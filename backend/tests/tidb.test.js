const express = require('express');
const { pool, testTiDBConnection } = require('../config/tidb');
const healthRoutes = require('../routes/healthRoutes');

let totalTests = 0;
let passedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${message}`);
  } else {
    console.error(`  [FAIL] ${message}`);
    process.exitCode = 1;
  }
}

async function runTiDBIntegrationTests() {
  console.log('================================================================');
  console.log('   SmartWaste TiDB Cloud Integration Test Suite');
  console.log('================================================================\n');

  let conn;
  let server;

  try {
    // 1. Environment & Connection Pool Verification
    console.log('--- SECTION 1: Configuration & Connection Pool ---');
    const requiredKeys = ['TIDB_HOST', 'TIDB_PORT', 'TIDB_USER', 'TIDB_PASSWORD', 'TIDB_DATABASE'];
    const allConfigured = requiredKeys.every((k) => Boolean(process.env[k] && String(process.env[k]).trim()));
    assert(allConfigured, 'All required TiDB environment variables are loaded (values omitted)');

    const connected = await testTiDBConnection();
    assert(connected === true, 'testTiDBConnection() succeeded over SSL/TLS');

    const [selectOneRows] = await pool.query('SELECT 1 AS ok');
    assert(selectOneRows?.[0]?.ok === 1, 'SELECT 1 executed successfully');

    const [dbRows] = await pool.query('SELECT DATABASE() AS active_db');
    assert(dbRows?.[0]?.active_db === 'smartwaste', 'Active database verified as smartwaste');

    conn = await pool.getConnection();
    assert(Boolean(conn), 'Connection acquired from pool');

    // 2. Schema & Table Verification
    console.log('\n--- SECTION 2: Schema & Table Inspection ---');
    const [tables] = await conn.query('SHOW TABLES');
    const tableNames = tables.map((row) => Object.values(row)[0]);
    assert(tableNames.includes('users'), 'Table "users" exists in smartwaste');
    assert(tableNames.includes('complaints'), 'Table "complaints" exists in smartwaste');

    const [userCols] = await conn.query('DESCRIBE users');
    const userFieldNames = userCols.map((c) => c.Field);
    for (const field of ['id', 'name', 'email', 'phone', 'password', 'role', 'created_at', 'updated_at']) {
      assert(userFieldNames.includes(field), `users table has column "${field}"`);
    }

    const [complaintCols] = await conn.query('DESCRIBE complaints');
    const complaintFieldNames = complaintCols.map((c) => c.Field);
    for (const field of [
      'id',
      'complaint_id',
      'citizen_id',
      'category',
      'description',
      'image',
      'latitude',
      'longitude',
      'address',
      'status',
      'priority',
      'assigned_worker_id',
      'verified_by_id',
      'rejection_reason',
      'completion_image',
      'resolution_note',
      'resolved_at',
      'created_at',
      'updated_at'
    ]) {
      assert(complaintFieldNames.includes(field), `complaints table has column "${field}"`);
    }

    // 3. Parameterized CRUD Operations inside Rolled-Back Transaction
    console.log('\n--- SECTION 3: Parameterized CRUD (Rolled-Back Transaction) ---');
    const [[{ count: initialUsers }]] = await conn.query('SELECT COUNT(*) AS count FROM users');
    const [[{ count: initialComplaints }]] = await conn.query('SELECT COUNT(*) AS count FROM complaints');

    await conn.beginTransaction();

    const uniqueSuffix = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const testEmail = `tidb_tx_${uniqueSuffix}@smartwaste.test`;
    const [userInsert] = await conn.execute(
      'INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)',
      ['Tx Test Citizen', testEmail, '9000000001', 'hashed_placeholder', 'CITIZEN']
    );
    const createdUserId = userInsert.insertId;
    assert(Boolean(createdUserId), 'CREATE user succeeded via parameterized INSERT');

    const testComplaintCode = `SW-TX-${Math.floor(1000 + Math.random() * 9000)}`;
    const [complaintInsert] = await conn.execute(
      'INSERT INTO complaints (complaint_id, citizen_id, category, description, image, latitude, longitude, address, status, priority) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        testComplaintCode,
        createdUserId,
        'BIOMEDICAL',
        'Temporary rolled-back test waste report',
        '/uploads/tx_test.png',
        16.3067,
        80.4365,
        'Test Sector 1',
        'PENDING',
        'HIGH'
      ]
    );
    const createdComplaintId = complaintInsert.insertId;
    assert(Boolean(createdComplaintId), 'CREATE complaint succeeded via parameterized INSERT');

    const [readUserRows] = await conn.execute(
      'SELECT id, name, email, role FROM users WHERE id = ?',
      [createdUserId]
    );
    assert(
      readUserRows.length === 1 && readUserRows[0].role === 'CITIZEN',
      'READ user succeeded via parameterized SELECT'
    );

    const [readComplaintRows] = await conn.execute(
      'SELECT id, complaint_id, category, status, priority FROM complaints WHERE complaint_id = ?',
      [testComplaintCode]
    );
    assert(
      readComplaintRows.length === 1 && readComplaintRows[0].status === 'PENDING',
      'READ complaint succeeded via parameterized SELECT'
    );

    const [updateResult] = await conn.execute(
      'UPDATE complaints SET status = ?, priority = ? WHERE id = ?',
      ['VERIFIED', 'MEDIUM', createdComplaintId]
    );
    assert(updateResult.affectedRows === 1, 'UPDATE complaint succeeded via parameterized UPDATE');

    const [updatedRows] = await conn.execute(
      'SELECT status, priority FROM complaints WHERE id = ?',
      [createdComplaintId]
    );
    assert(
      updatedRows[0].status === 'VERIFIED' && updatedRows[0].priority === 'MEDIUM',
      'UPDATE verified by subsequent READ'
    );

    const [delCompResult] = await conn.execute('DELETE FROM complaints WHERE id = ?', [createdComplaintId]);
    const [delUserResult] = await conn.execute('DELETE FROM users WHERE id = ?', [createdUserId]);
    assert(delCompResult.affectedRows === 1, 'DELETE complaint succeeded via parameterized DELETE');
    assert(delUserResult.affectedRows === 1, 'DELETE user succeeded via parameterized DELETE');

    await conn.rollback();
    console.log('  [INFO] Transaction rolled back cleanly.');

    const [[{ count: finalUsers }]] = await conn.query('SELECT COUNT(*) AS count FROM users');
    const [[{ count: finalComplaints }]] = await conn.query('SELECT COUNT(*) AS count FROM complaints');
    assert(finalUsers === initialUsers, 'users row count unchanged after rollback');
    assert(finalComplaints === initialComplaints, 'complaints row count unchanged after rollback');

    // 4. Error Handling & Parameterized Query Safety
    console.log('\n--- SECTION 4: Error Handling & SQL Safety ---');
    const [injectionSafeRows] = await conn.execute(
      'SELECT id FROM complaints WHERE complaint_id = ?',
      ["' OR '1'='1"]
    );
    assert(injectionSafeRows.length === 0, 'Parameterized query treats SQL-injection payload as literal value');

    let invalidEnumRejected = false;
    await conn.beginTransaction();
    try {
      await conn.execute(
        'INSERT INTO complaints (complaint_id, citizen_id, category, description, image) VALUES (?, ?, ?, ?, ?)',
        [`SW-ERR-${Date.now()}`, 999999, 'INVALID_CATEGORY', 'Invalid enum check', '/uploads/err.png']
      );
    } catch (err) {
      invalidEnumRejected = true;
    } finally {
      await conn.rollback();
    }
    assert(invalidEnumRejected, 'Invalid enum constraint error caught and rolled back cleanly');

    // 5. Health Endpoint HTTP Integration
    console.log('\n--- SECTION 5: Health Route Integration ---');
    const app = express();
    app.use('/api/health', healthRoutes);
    app.get('/api/db-test', healthRoutes.dbTestHandler);

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', resolve);
    });
    const { port } = server.address();

    const basicRes = await fetch(`http://127.0.0.1:${port}/api/health`);
    const basicJson = await basicRes.json();
    assert(
      basicRes.status === 200 && basicJson.message === 'SmartWaste backend is running',
      'GET /api/health preserves exact existing response'
    );

    const dbHealthRes = await fetch(`http://127.0.0.1:${port}/api/health/db`);
    const dbHealthJson = await dbHealthRes.json();
    assert(
      dbHealthRes.status === 200 &&
        dbHealthJson.success === true &&
        dbHealthJson.tidb === 'connected' &&
        dbHealthJson.database === 'smartwaste',
      'GET /api/health/db reports TiDB connected to smartwaste'
    );

    const dbTestRes = await fetch(`http://127.0.0.1:${port}/api/db-test`);
    const dbTestJson = await dbTestRes.json();
    assert(
      dbTestRes.status === 200 &&
        dbTestJson.success === true &&
        dbTestJson.message === 'TiDB connected successfully',
      'GET /api/db-test returns TiDB connected successfully'
    );
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (conn) {
      conn.release();
    }
    await pool.end();
  }

  console.log('\n================================================================');
  console.log(`TIDB INTEGRATION TEST RESULTS: ${passedTests} / ${totalTests} passed`);
  console.log('================================================================\n');

  if (passedTests !== totalTests) {
    process.exitCode = 1;
  }
}

runTiDBIntegrationTests().catch((err) => {
  console.error('[TiDB Test Suite Error]', err.code || err.message);
  process.exitCode = 1;
});
