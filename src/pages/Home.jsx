import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  MapPin,
  ShieldCheck,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileQuestion,
  TrendingDown,
  Activity,
  Layers,
  Users,
  Building2,
  Truck,
  ArrowRight,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import Button from '../components/Button';
import FeatureCard from '../components/FeatureCard';
import RoleCard from '../components/RoleCard';
import './Home.css';

export default function Home({ onOpenComingSoon }) {
  const navigate = useNavigate();

  const handleReportClick = (e) => {
    e.preventDefault();
    navigate('/report');
  };

  return (
    <div className="home-page">
      {/* =========================================================================
          HERO SECTION
          ========================================================================= */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            <div className="hero-pill">
              <span className="hero-pill-indicator"></span>
              Smart Waste Management System
            </div>
            <h1 className="hero-heading">
              Report Waste. Track Action. <span className="text-highlight">Build a Cleaner Community.</span>
            </h1>
            <p className="hero-description">
              A smart web-based platform that helps citizens report biomedical and industrial waste through photo-based reporting and device geolocation (latitude and longitude), enabling authorities to verify complaints, track field worker assignments, and achieve transparent waste resolution.
            </p>
            <div className="hero-actions">
              <Button
                variant="primary"
                size="lg"
                onClick={handleReportClick}
                icon={<Camera size={20} />}
              >
                Report Waste
              </Button>
              <Button
                to="/how-it-works"
                variant="outline"
                size="lg"
                icon={<ArrowRight size={18} />}
                iconPosition="right"
              >
                How It Works
              </Button>
            </div>
            <div className="hero-footer-badges">
              <div className="hero-badge-item">
                <ShieldCheck size={16} className="hero-badge-icon" />
                <span>Biomedical & Industrial Waste Focus</span>
              </div>
              <div className="hero-badge-item">
                <MapPin size={16} className="hero-badge-icon" />
                <span>Device Geolocation (Lat/Long)</span>
              </div>
            </div>
          </div>

          {/* HERO VISUAL: System Workflow Diagram */}
          <div className="hero-visual-wrapper">
            <div className="workflow-diagram-card">
              <div className="workflow-card-header">
                <div className="workflow-card-dots">
                  <span className="dot red"></span>
                  <span className="dot yellow"></span>
                  <span className="dot green"></span>
                </div>
                <span className="workflow-card-title">System Workflow</span>
              </div>

              <div className="workflow-flow-container">
                {/* Step 1: Citizen */}
                <div className="flow-node">
                  <div className="flow-node-icon citizen-icon">
                    <Users size={20} />
                  </div>
                  <div className="flow-node-text">
                    <span className="flow-node-role">Citizen</span>
                    <span className="flow-node-sub">Discovers hazardous waste site</span>
                  </div>
                </div>

                <div className="flow-arrow">
                  <ChevronDown size={18} />
                </div>

                {/* Step 2: Evidence */}
                <div className="flow-evidence-box">
                  <div className="evidence-badge photo-badge">
                    <Camera size={15} />
                    <span>Photo Evidence</span>
                  </div>
                  <span className="evidence-plus">+</span>
                  <div className="evidence-badge geo-badge">
                    <MapPin size={15} />
                    <span>Device Geolocation</span>
                  </div>
                </div>

                <div className="flow-arrow">
                  <ChevronDown size={18} />
                </div>

                {/* Step 3: Platform */}
                <div className="flow-node platform-node">
                  <div className="flow-node-icon platform-icon">
                    <Layers size={20} />
                  </div>
                  <div className="flow-node-text">
                    <span className="flow-node-role">SmartWaste Platform</span>
                    <span className="flow-node-sub">Digital intake & geofence logging</span>
                  </div>
                </div>

                <div className="flow-arrow">
                  <ChevronDown size={18} />
                </div>

                {/* Step 4: Authority */}
                <div className="flow-node">
                  <div className="flow-node-icon authority-icon">
                    <Building2 size={20} />
                  </div>
                  <div className="flow-node-text">
                    <span className="flow-node-role">Authority / Municipality</span>
                    <span className="flow-node-sub">Verifies report & assigns task</span>
                  </div>
                </div>

                <div className="flow-arrow">
                  <ChevronDown size={18} />
                </div>

                {/* Step 5: Worker */}
                <div className="flow-node">
                  <div className="flow-node-icon worker-icon">
                    <Truck size={20} />
                  </div>
                  <div className="flow-node-text">
                    <span className="flow-node-role">Field Worker</span>
                    <span className="flow-node-sub">Executes safe waste disposal</span>
                  </div>
                </div>

                <div className="flow-arrow">
                  <ChevronDown size={18} />
                </div>

                {/* Step 6: Resolved */}
                <div className="flow-node resolved-node">
                  <div className="flow-node-icon resolved-icon">
                    <CheckCircle size={20} />
                  </div>
                  <div className="flow-node-text">
                    <span className="flow-node-role">✓ Resolved</span>
                    <span className="flow-node-sub">Resolution logged with photo proof</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          PROBLEM SECTION: "Why Smart Waste Management?"
          ========================================================================= */}
      <section className="section-problems">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Current Bottlenecks</span>
            <h2 className="section-title">Why Smart Waste Management?</h2>
            <p className="section-description">
              Traditional municipal mechanisms struggle with hazardous biomedical and industrial waste due to outdated manual reporting and lack of real-time coordination.
            </p>
          </div>

          <div className="problem-cards-grid">
            <div className="problem-card">
              <div className="problem-icon-wrapper danger-bg">
                <Clock size={24} />
              </div>
              <h3 className="problem-title">1. Delayed Reporting</h3>
              <p className="problem-desc">
                Citizens often depend on phone calls or manual written complaints, leading to days of delay before authorities even register the incident.
              </p>
            </div>

            <div className="problem-card">
              <div className="problem-icon-wrapper warning-bg">
                <MapPin size={24} />
              </div>
              <h3 className="problem-title">2. Poor Location Tracking</h3>
              <p className="problem-desc">
                Authorities may not receive accurate information about where waste is located, causing sanitation crews to search blindly or miss dumping hotspots.
              </p>
            </div>

            <div className="problem-card">
              <div className="problem-icon-wrapper info-bg">
                <TrendingDown size={24} />
              </div>
              <h3 className="problem-title">3. Slow Response</h3>
              <p className="problem-desc">
                Without centralized digital tracking, complaints remain stalled across departments without designated responsibility or timeline metrics.
              </p>
            </div>

            <div className="problem-card">
              <div className="problem-icon-wrapper neutral-bg">
                <FileQuestion size={24} />
              </div>
              <h3 className="problem-title">4. Limited Transparency</h3>
              <p className="problem-desc">
                Citizens often cannot see what happened after submitting a complaint, creating distrust and discouraging active civic participation.
              </p>
            </div>

            <div className="problem-card problem-card-wide">
              <div className="problem-icon-wrapper alert-bg">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="problem-title">5. Environmental & Health Risks</h3>
                <p className="problem-desc">
                  Improper biomedical and industrial waste disposal can leach toxins into groundwater, cause epidemics, and expose sanitation workers and children to infectious pathogens.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SOLUTION SECTION: "Our Smart Approach"
          Report → Locate → Verify → Track → Resolve
          ========================================================================= */}
      <section className="section-solution">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Streamlined Process</span>
            <h2 className="section-title">Our Smart Approach</h2>
            <p className="section-description">
              A transparent, 5-stage closed-loop architecture designed to eliminate bottlenecks from incident detection to safe remediation.
            </p>
          </div>

          <div className="approach-grid">
            {/* Stage 1 */}
            <div className="approach-card">
              <div className="approach-badge">Stage 01</div>
              <div className="approach-icon">
                <Camera size={28} />
              </div>
              <h3 className="approach-title">REPORT</h3>
              <p className="approach-desc">
                Citizen photographs the waste and uploads the image through the platform.
              </p>
            </div>

            {/* Stage 2 */}
            <div className="approach-card">
              <div className="approach-badge">Stage 02</div>
              <div className="approach-icon">
                <MapPin size={28} />
              </div>
              <h3 className="approach-title">LOCATE</h3>
              <p className="approach-desc">
                The device's geolocation capability obtains the current location and provides latitude and longitude coordinates.
              </p>
            </div>

            {/* Stage 3 */}
            <div className="approach-card">
              <div className="approach-badge">Stage 03</div>
              <div className="approach-icon">
                <ShieldCheck size={28} />
              </div>
              <h3 className="approach-title">VERIFY</h3>
              <p className="approach-desc">
                The authority reviews the photograph, description and location information and verifies the complaint.
              </p>
            </div>

            {/* Stage 4 */}
            <div className="approach-card">
              <div className="approach-badge">Stage 04</div>
              <div className="approach-icon">
                <Search size={28} />
              </div>
              <h3 className="approach-title">TRACK</h3>
              <p className="approach-desc">
                The verified complaint is assigned to the appropriate field worker and its status is digitally tracked.
              </p>
            </div>

            {/* Stage 5 */}
            <div className="approach-card approach-card-success">
              <div className="approach-badge badge-success">Stage 05</div>
              <div className="approach-icon icon-success">
                <CheckCircle size={28} />
              </div>
              <h3 className="approach-title">RESOLVE</h3>
              <p className="approach-desc">
                The waste is addressed and completion evidence is recorded.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          KEY FEATURES SECTION
          ========================================================================= */}
      <section className="section-features">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Core Capabilities</span>
            <h2 className="section-title">Key Features</h2>
            <p className="section-description">
              Practical digital tools engineered to deliver accountability and rapid municipal coordination.
            </p>
          </div>

          <div className="features-grid">
            <FeatureCard
              icon={<Camera size={26} />}
              title="Photo-Based Reporting"
              description="Citizens can upload photographic evidence of improperly disposed waste."
              badge="Evidence"
            />
            <FeatureCard
              icon={<MapPin size={26} />}
              title="Device Geolocation"
              description="The application can obtain the waste site's latitude and longitude when a report is submitted."
              badge="Coordinates"
            />
            <FeatureCard
              icon={<ShieldCheck size={26} />}
              title="Complaint Verification"
              description="Authorities can review photographs, descriptions and location information before taking action."
              badge="Authority"
            />
            <FeatureCard
              icon={<Activity size={26} />}
              title="Complaint Status Tracking"
              description="Citizens can track the progress of their submitted complaints."
              badge="Transparency"
            />
            <FeatureCard
              icon={<Truck size={26} />}
              title="Worker Assignment"
              description="Authorities can assign verified complaints to appropriate field workers."
              badge="Operations"
            />
            <FeatureCard
              icon={<CheckCircle size={26} />}
              title="Resolution Evidence"
              description="Workers can provide evidence after the waste has been addressed."
              badge="Verification"
            />
          </div>
        </div>
      </section>

      {/* =========================================================================
          WHO BENEFITS SECTION: "Built for Everyone"
          ========================================================================= */}
      <section className="section-benefits">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Ecosystem Stakeholders</span>
            <h2 className="section-title">Built for Everyone</h2>
            <p className="section-description">
              Connecting community members, municipal regulators, and frontline sanitization workers onto one unified portal.
            </p>
          </div>

          <div className="roles-grid">
            <RoleCard
              role="Civic Role"
              title="Citizens"
              tagline="Report waste easily and track what happens to your complaint."
              description="Empowers everyday residents to take active stewardship of their neighborhoods with instant smartphone reporting and status notifications."
              icon={<Users size={26} />}
              features={[
                'Instant photo upload with device geolocation',
                'Transparent status notifications',
                'Safer and cleaner local neighborhoods'
              ]}
            />
            <RoleCard
              role="Administrative Role"
              title="Authorities"
              tagline="Receive structured complaints, verify reports and coordinate waste removal."
              description="Provides municipal health and pollution control officers with an organized digital board to prioritize biomedical hazards and monitor dispatch metrics."
              icon={<Building2 size={26} />}
              features={[
                'Centralized digital complaint dashboard',
                'Verified image and location vetting',
                'Worker routing and analytics oversight'
              ]}
            />
            <RoleCard
              role="Operational Role"
              title="Field Workers"
              tagline="View assigned tasks, locate waste sites and update completion status."
              description="Equips frontline sanitation staff with location coordinates to waste dumpsites and easy completion checklists."
              icon={<Truck size={26} />}
              features={[
                'Clear prioritized task assignments',
                'Accurate location coordinates to waste site',
                'Post-cleaning completion photo upload'
              ]}
            />
          </div>
        </div>
      </section>

      {/* =========================================================================
          FINAL CTA SECTION
          ========================================================================= */}
      <section className="section-cta">
        <div className="container">
          <div className="cta-banner">
            <div className="cta-content">
              <span className="cta-badge">Community Action</span>
              <h2 className="cta-heading">Help Build a Cleaner Community</h2>
              <p className="cta-text">
                Report waste digitally, provide accurate location information and help authorities respond faster. Together, we can prevent illegal biomedical and industrial dumping.
              </p>
              <div className="cta-buttons">
                <Button to="/how-it-works" variant="secondary" size="lg">
                  Learn How It Works
                </Button>
                <Button to="/register" variant="primary" size="lg" icon={<ArrowRight size={18} />} iconPosition="right">
                  Get Started
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
