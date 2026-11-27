const jwt = require('jsonwebtoken');

const BASE_URL = 'http://127.0.0.1:5000';
const JWT_SECRET = process.env.JWT_SECRET || 'smartwaste_dev_secret_key_2026_secure';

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

// Minimal valid 1x1 PNG buffer
const validPngBuffer = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2d450000000049454e44ae426082',
  'hex'
);

async function jsonRequest(method, endpoint, body = null, token = null) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  let parsed = null;
  const text = await res.text();
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    parsed = text;
  }
  return { status: res.status, body: parsed };
}

async function runAudit() {
  console.log('================================================================');
  console.log('   SmartWaste Backend Automated Test Suite (Isolated Environment)');
  console.log('================================================================\n');

  // SECTION 1: AUTHENTICATION & AUTHORIZATION AUDIT
  console.log('--- SECTION 1: Authentication & Authorization Audit ---');

  const testEmail = `audit_citizen_${Date.now()}@test.com`;
  const registerRes = await jsonRequest('POST', '/api/auth/register', {
    name: 'Audit Citizen',
    email: testEmail,
    phone: '9876543210',
    password: 'password123'
  });
  assert(registerRes.status === 201, 'Registration returns 201 Created');
  assert(registerRes.body.user && !registerRes.body.user.password, 'Password hash is NOT exposed in registration response');
  assert(registerRes.body.user.role === 'CITIZEN', 'Registration strictly forces CITIZEN role');
  const auditCitizenToken = registerRes.body.token;
  const auditCitizenId = registerRes.body.user.id || registerRes.body.user._id;

  const citizenLogin = await jsonRequest('POST', '/api/auth/login', {
    email: 'citizen@smartwaste.demo',
    password: 'password123'
  });
  assert(citizenLogin.status === 200, 'Citizen login successful (200)');
  assert(!citizenLogin.body.user.password, 'Password hash NOT exposed in login response');
  const citizenToken = citizenLogin.body.token;

  const adminLogin = await jsonRequest('POST', '/api/auth/login', {
    email: 'admin@smartwaste.demo',
    password: 'password123'
  });
  assert(adminLogin.status === 200, 'Admin login successful (200)');
  const adminToken = adminLogin.body.token;

  const workerLogin = await jsonRequest('POST', '/api/auth/login', {
    email: 'worker@smartwaste.demo',
    password: 'password123'
  });
  assert(workerLogin.status === 200, 'Worker login successful (200)');
  const workerToken = workerLogin.body.token;
  const workerId = workerLogin.body.user.id || workerLogin.body.user._id;

  // Reject Expired Tokens
  const expiredToken = jwt.sign(
    { id: auditCitizenId, role: 'CITIZEN' },
    JWT_SECRET,
    { expiresIn: '-1h' }
  );
  const expiredRes = await jsonRequest('GET', '/api/auth/me', null, expiredToken);
  assert(expiredRes.status === 401, 'Expired token is rejected with 401 Unauthorized');

  // Reject Tampered Tokens
  const tamperedRes = await jsonRequest('GET', '/api/auth/me', null, 'invalid.token.here');
  assert(tamperedRes.status === 401, 'Tampered token is rejected with 401 Unauthorized');

  // Role Access Checks
  const citizenToAdmin = await jsonRequest('GET', '/api/admin/complaints', null, citizenToken);
  assert(citizenToAdmin.status === 403, 'Citizen blocked from admin endpoints with 403 Forbidden');

  const citizenToWorker = await jsonRequest('GET', '/api/worker/tasks', null, citizenToken);
  assert(citizenToWorker.status === 403, 'Citizen blocked from worker endpoints with 403 Forbidden');

  const workerToAdmin = await jsonRequest('GET', '/api/admin/complaints', null, workerToken);
  assert(workerToAdmin.status === 403, 'Worker blocked from admin endpoints with 403 Forbidden');

  const unauthRes = await jsonRequest('GET', '/api/complaints/my');
  assert(unauthRes.status === 401, 'Unauthenticated request rejected with 401 Unauthorized');

  // SECTION 2: INPUT VALIDATION AUDIT
  console.log('\n--- SECTION 2: Input & File Upload Validation Audit ---');

  const dupEmailRes = await jsonRequest('POST', '/api/auth/register', {
    name: 'Duplicate Email User',
    email: testEmail,
    phone: '9876543210',
    password: 'password123'
  });
  assert(dupEmailRes.status === 409, 'Duplicate email registration rejected with 409 Conflict');

  const shortPassRes = await jsonRequest('POST', '/api/auth/register', {
    name: 'Short Password User',
    email: `shortpass_${Date.now()}@test.com`,
    phone: '9876543210',
    password: '123'
  });
  assert(shortPassRes.status === 400, 'Password < 6 chars rejected with 400 Bad Request');

  const invalidEmailRes = await jsonRequest('POST', '/api/auth/register', {
    name: 'Bad Email User',
    email: 'not-an-email',
    phone: '9876543210',
    password: 'password123'
  });
  assert(invalidEmailRes.status === 400, 'Invalid email format rejected with 400 Bad Request');

  // SECTION 3: WORKFLOW AUDIT
  console.log('\n--- SECTION 3: 14-Step Application Workflow ---');

  const mainReportForm = new FormData();
  mainReportForm.append('category', 'INDUSTRIAL');
  mainReportForm.append('description', 'Chemical solvent leak and corroded drums behind industrial warehouse.');
  mainReportForm.append('address', 'Plot 45, Phase II Industrial Estate');
  mainReportForm.append('latitude', '12.971598');
  mainReportForm.append('longitude', '77.594562');
  mainReportForm.append('image', new Blob([validPngBuffer], { type: 'image/png' }), 'solvent_drums.png');

  const mainReportRes = await fetch(`${BASE_URL}/api/complaints`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${citizenToken}` },
    body: mainReportForm
  });
  const mainReportData = await mainReportRes.json();
  assert(mainReportRes.status === 201, 'Citizen complaint submitted successfully (201 Created)');
  assert(mainReportData.complaint.latitude === 12.971598, 'Latitude stored accurately');
  assert(mainReportData.complaint.longitude === 77.594562, 'Longitude stored accurately');

  const mainComplaintId = mainReportData.complaint.complaintId;
  assert(mainComplaintId && /^SW-\d{4}-\d{4}$/.test(mainComplaintId), `Complaint ID format matches SW-YYYY-XXXX (${mainComplaintId})`);

  // Admin Verification
  const verifyRes = await jsonRequest('PATCH', `/api/admin/complaints/${mainComplaintId}/verify`, {}, adminToken);
  assert(verifyRes.status === 200, `Admin verified complaint ${mainComplaintId} (200 OK)`);
  assert(verifyRes.body.complaint.status === 'VERIFIED', 'Status transitioned to VERIFIED');

  // Worker Assignment
  const assignRes = await jsonRequest('PATCH', `/api/admin/complaints/${mainComplaintId}/assign`, {
    workerId: workerId
  }, adminToken);
  assert(assignRes.status === 200, `Assigned complaint ${mainComplaintId} to worker (200 OK)`);
  assert(assignRes.body.complaint.status === 'ASSIGNED', 'Status transitioned to ASSIGNED');

  // Worker Start Task
  const startTaskRes = await jsonRequest('PATCH', `/api/worker/tasks/${mainComplaintId}/start`, {}, workerToken);
  assert(startTaskRes.status === 200, `Worker started task ${mainComplaintId} (200 OK)`);
  assert(startTaskRes.body.task.status === 'IN_PROGRESS', 'Status transitioned to IN_PROGRESS');

  // Worker Resolve Task
  const legitResolve = new FormData();
  legitResolve.append('image', new Blob([validPngBuffer], { type: 'image/png' }), 'remediated_drums.png');
  legitResolve.append('resolutionNote', 'Solvent containers safely transferred to hazardous disposal truck. Site neutralized and washed.');

  const legitResolveRes = await fetch(`${BASE_URL}/api/worker/tasks/${mainComplaintId}/resolve`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${workerToken}` },
    body: legitResolve
  });
  const legitResolveData = await legitResolveRes.json();
  assert(legitResolveRes.status === 200, `Worker resolved task ${mainComplaintId} (200 OK)`);
  assert(legitResolveData.task.status === 'RESOLVED', 'Status transitioned to RESOLVED');
  assert(typeof legitResolveData.task.completionImage === 'string', 'Completion evidence photo saved');

  // Citizen Track
  const citizenTrack = await jsonRequest('GET', `/api/complaints/${mainComplaintId}`, null, citizenToken);
  assert(citizenTrack.status === 200, `Citizen tracking ${mainComplaintId} successful`);
  assert(citizenTrack.body.complaint.status === 'RESOLVED', 'Citizen sees updated RESOLVED status');

  // Privacy Isolation Check
  const otherCitizenQuery = await jsonRequest('GET', `/api/complaints/${mainComplaintId}`, null, auditCitizenToken);
  assert(otherCitizenQuery.status === 403, 'Citizen cannot access another citizen complaint (403 Forbidden)');

  console.log('\n================================================================');
  console.log(`TEST RESULTS: ${passedTests} / ${totalTests} tests passed (${Math.round((passedTests / totalTests) * 100)}%)`);
  console.log('================================================================\n');

  if (passedTests !== totalTests) {
    process.exit(1);
  }
}

runAudit().catch(err => {
  console.error('[TEST ERROR]', err);
  process.exit(1);
});
