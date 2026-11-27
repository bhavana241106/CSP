import React from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  MapPin,
  ShieldCheck,
  Search,
  CheckCircle,
  AlertCircle,
  FileSpreadsheet,
  PhoneOff,
  EyeOff,
  Clock,
  Zap,
  Users,
  Building2,
  Truck,
  ArrowRight,
  TrendingUp,
  FileCheck,
  Check
} from 'lucide-react';
import Button from '../components/Button';
import RoleCard from '../components/RoleCard';
import './HowItWorks.css';

export default function HowItWorks() {
  const steps = [
    {
      num: '1',
      title: 'REPORT',
      tag: 'Citizen Action',
      desc: 'The citizen uploads a photograph of the biomedical, industrial or other improperly disposed waste.',
      icon: <Camera size={26} />,
      detail: 'Photographic evidence is attached along with description and category selection.'
    },
    {
      num: '2',
      title: 'LOCATE',
      tag: 'Device Geolocation',
      desc: 'The application requests device geolocation permission and obtains the latitude and longitude of the waste site.',
      icon: <MapPin size={26} />,
      detail: 'Example: Latitude: 16.3067, Longitude: 80.4365. The coordinates are attached to the complaint.'
    },
    {
      num: '3',
      title: 'VERIFY',
      tag: 'Authority Review',
      desc: 'The authority reviews the submitted photograph, description and location coordinates.',
      icon: <ShieldCheck size={26} />,
      detail: 'Biomedical biohazards are prioritized for swift containment and regulatory review.'
    },
    {
      num: '4',
      title: 'TRACK',
      tag: 'Worker Assignment',
      desc: 'The authority assigns the complaint to a field worker and the complaint status can be tracked.',
      icon: <Search size={26} />,
      detail: 'Citizens receive automated status updates as the ticket progresses through dispatch.'
    },
    {
      num: '5',
      title: 'RESOLVE',
      tag: 'Resolution Evidence',
      desc: 'The field worker addresses the waste and submits completion evidence.',
      icon: <CheckCircle size={26} />,
      detail: 'Workers provide post-cleanup photo evidence before the complaint ticket is resolved.'
    }
  ];

  return (
    <div className="how-it-works-page">
      {/* =========================================================================
          HERO SECTION
          ========================================================================= */}
      <section className="hiw-hero">
        <div className="container">
          <div className="hiw-hero-content">
            <span className="section-badge">Architecture & Workflow</span>
            <h1 className="hiw-hero-title">How SmartWaste Works</h1>
            <p className="hiw-hero-subtitle">
              From reporting a waste issue to resolving it — every step is digitally tracked.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION: THE PROBLEM
          ========================================================================= */}
      <section className="hiw-section">
        <div className="container">
          <div className="problem-comparison-box">
            <div className="comparison-header">
              <span className="comparison-badge danger-pill">Current Challenges</span>
              <h2 className="comparison-title">The Problem With Traditional Waste Management</h2>
              <p className="comparison-intro">
                Conventional municipal workflows struggle when dealing with hazardous industrial effluents and biomedical waste:
              </p>
            </div>

            <div className="problem-points-grid">
              <div className="problem-point-card">
                <div className="point-icon-box danger-icon">
                  <FileSpreadsheet size={22} />
                </div>
                <div>
                  <h4 className="point-title">Manual Inspections</h4>
                  <p className="point-text">Relying on periodic physical patrols means hazardous dumps remain unnoticed for weeks.</p>
                </div>
              </div>

              <div className="problem-point-card">
                <div className="point-icon-box danger-icon">
                  <PhoneOff size={22} />
                </div>
                <div>
                  <h4 className="point-title">Phone Complaints</h4>
                  <p className="point-text">Verbal telephone reports lack visual proof, leading to misunderstood severity.</p>
                </div>
              </div>

              <div className="problem-point-card">
                <div className="point-icon-box danger-icon">
                  <AlertCircle size={22} />
                </div>
                <div>
                  <h4 className="point-title">Unstructured Reporting</h4>
                  <p className="point-text">Complaints submitted via varied informal channels fail to reach designated sanitation officers.</p>
                </div>
              </div>

              <div className="problem-point-card">
                <div className="point-icon-box danger-icon">
                  <Clock size={22} />
                </div>
                <div>
                  <h4 className="point-title">Delayed Communication</h4>
                  <p className="point-text">Bureaucratic paper routing delays field worker dispatch by multiple business days.</p>
                </div>
              </div>

              <div className="problem-point-card">
                <div className="point-icon-box danger-icon">
                  <MapPin size={22} />
                </div>
                <div>
                  <h4 className="point-title">Limited Location Information</h4>
                  <p className="point-text">Vague landmark descriptions cause collection crews to waste hours searching the field.</p>
                </div>
              </div>

              <div className="problem-point-card">
                <div className="point-icon-box danger-icon">
                  <EyeOff size={22} />
                </div>
                <div>
                  <h4 className="point-title">Lack of Status Visibility</h4>
                  <p className="point-text">Citizens receive zero transparency into whether actions were taken or tickets closed.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION: OUR SOLUTION
          ========================================================================= */}
      <section className="hiw-section bg-white">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Integrated Paradigm</span>
            <h2 className="section-title">Our Solution</h2>
            <p className="section-description">
              SmartWaste unites seven critical components into a single, cohesive civic-tech engine:
            </p>
          </div>

          <div className="solution-formula-wrapper">
            <div className="formula-pill">
              <Camera size={18} />
              <span>Photo Evidence</span>
            </div>
            <span className="formula-operator">+</span>
            <div className="formula-pill">
              <MapPin size={18} />
              <span>Device Geolocation</span>
            </div>
            <span className="formula-operator">+</span>
            <div className="formula-pill">
              <FileCheck size={18} />
              <span>Digital Reporting</span>
            </div>
            <span className="formula-operator">+</span>
            <div className="formula-pill">
              <ShieldCheck size={18} />
              <span>Authority Verification</span>
            </div>
            <span className="formula-operator">+</span>
            <div className="formula-pill">
              <Truck size={18} />
              <span>Worker Assignment</span>
            </div>
            <span className="formula-operator">+</span>
            <div className="formula-pill">
              <Search size={18} />
              <span>Status Tracking</span>
            </div>
            <span className="formula-operator">+</span>
            <div className="formula-pill formula-pill-success">
              <CheckCircle size={18} />
              <span>Resolution Evidence</span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION: FIVE-STEP WORKFLOW (TIMELINE)
          Horizontal on desktop, vertical on mobile
          ========================================================================= */}
      <section className="hiw-section timeline-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">End-To-End Lifecycle</span>
            <h2 className="section-title">The Five-Step Workflow</h2>
            <p className="section-description">
              Follow a single report through its complete lifecycle from discovery to verified cleanup.
            </p>
          </div>

          <div className="timeline-container">
            <div className="timeline-track">
              {steps.map((step, index) => (
                <div key={index} className="timeline-step">
                  <div className="timeline-marker">
                    <div className="marker-number">{step.num}</div>
                    {index < steps.length - 1 && <div className="timeline-connector"></div>}
                  </div>
                  <div className="timeline-card">
                    <div className="step-tag">{step.tag}</div>
                    <div className="step-icon-circle">{step.icon}</div>
                    <h3 className="step-headline">STEP {step.num} — {step.title}</h3>
                    <p className="step-body">{step.desc}</p>
                    <div className="step-extra">
                      <span className="extra-bullet">•</span> {step.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* IMPORTANT LOCATION EXPLANATION */}
          <div className="geolocation-explanation-card">
            <div className="geo-icon-circle">
              <MapPin size={26} />
            </div>
            <div className="geo-explanation-content">
              <span className="geo-explanation-badge">Geolocation Architecture</span>
              <h3 className="geo-explanation-title">How Waste Location Is Captured</h3>
              <p className="geo-explanation-text">
                "SmartWaste uses device geolocation to capture the location of a reported waste site. The user's latitude and longitude are recorded when the report is submitted; the system does not continuously track the user's location."
              </p>
              <div className="geo-spec-pills">
                <span className="spec-pill">• Device Geolocation API</span>
                <span className="spec-pill">• Latitude & Longitude captured at submission</span>
                <span className="spec-pill">• No dedicated GPS hardware required</span>
                <span className="spec-pill">• Zero continuous tracking or background monitoring</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION: USER ROLES
          ========================================================================= */}
      <section className="hiw-section bg-white">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Target Users</span>
            <h2 className="section-title">Platform User Roles</h2>
            <p className="section-description">
              Three dedicated stakeholder views working collaboratively to maintain environmental hygiene.
            </p>
          </div>

          <div className="roles-grid">
            <RoleCard
              role="Public Contributor"
              title="Citizen"
              tagline="Report waste and track complaints."
              description="Citizens are the eyes on the ground. When encountering dumped hospital syringes, chemical barrels, or overflowing bins, they snap a photo and submit."
              icon={<Users size={26} />}
              features={[
                'Capture & upload photo evidence',
                'Capture location coordinates at time of report',
                'Live tracking of complaint status'
              ]}
            />
            <RoleCard
              role="Municipal Oversight"
              title="Authority"
              tagline="Verify complaints, assign workers and monitor overall activity."
              description="Municipal and environmental protection authorities validate submissions, filter out spam, categorize waste severity, and schedule field teams."
              icon={<Building2 size={26} />}
              features={[
                'Triage incoming complaints',
                'Assign tasks to municipal workers',
                'Analyze locality trends & recurrence'
              ]}
            />
            <RoleCard
              role="Execution & Cleanup"
              title="Field Worker"
              tagline="View assigned tasks, visit locations and update task status."
              description="Sanitation personnel on the ground receive tasks on their device, navigate directly to coordinates, safely handle disposal, and upload proof."
              icon={<Truck size={26} />}
              features={[
                'Receive recorded latitude & longitude coordinates',
                'Follow specialized disposal protocols',
                'Submit post-cleanup completion photo'
              ]}
            />
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION: EXPECTED BENEFITS
          ========================================================================= */}
      <section className="hiw-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Impact Metrics</span>
            <h2 className="section-title">Expected Benefits</h2>
            <p className="section-description">
              Tangible community and administrative benefits realized by transitioning from paper complaints to SmartWaste.
            </p>
          </div>

          <div className="benefits-grid">
            <div className="benefit-card">
              <div className="benefit-icon-box">
                <Zap size={24} />
              </div>
              <h3 className="benefit-title">Faster Reporting</h3>
              <p className="benefit-desc">Reports are lodged in under 60 seconds directly from a phone, eliminating the friction of visiting municipal offices.</p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon-box">
                <MapPin size={24} />
              </div>
              <h3 className="benefit-title">Accurate Location</h3>
              <p className="benefit-desc">Exact latitude and longitude coordinates guide cleanup crews directly to the dump site, reducing response latency and vehicle fuel waste.</p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon-box">
                <Users size={24} />
              </div>
              <h3 className="benefit-title">Better Communication</h3>
              <p className="benefit-desc">Direct digital channels connect citizens, municipal controllers, and workers with automated milestones and feedback.</p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon-box">
                <Search size={24} />
              </div>
              <h3 className="benefit-title">Transparent Tracking</h3>
              <p className="benefit-desc">Public visibility into open vs. resolved complaints ensures no complaint is quietly archived without verified action.</p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon-box">
                <ShieldCheck size={24} />
              </div>
              <h3 className="benefit-title">Improved Accountability</h3>
              <p className="benefit-desc">Mandatory post-cleanup photos create a verifiable audit trail for environmental compliance officers.</p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon-box">
                <TrendingUp size={24} />
              </div>
              <h3 className="benefit-title">Better Waste Management</h3>
              <p className="benefit-desc">Structured digital logs help city planners identify illegal biomedical dumping patterns and improve zoning enforcement.</p>
            </div>
          </div>

          {/* Quick CTA */}
          <div className="hiw-bottom-cta">
            <h3>Ready to get started with SmartWaste?</h3>
            <div className="hiw-cta-actions">
              <Button to="/register" variant="primary" size="md">
                Register An Account
              </Button>
              <Button to="/login" variant="outline" size="md">
                Sign In To Demo
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
