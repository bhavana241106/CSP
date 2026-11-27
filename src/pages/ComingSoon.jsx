import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Clock, ArrowLeft, ShieldCheck, Camera, MapPin, Search } from 'lucide-react';
import Button from '../components/Button';
import './ComingSoon.css';

export default function ComingSoon({ customTitle = null, customMessage = null }) {
  const location = useLocation();

  // Determine dynamic title and context based on route
  const getRouteDetails = () => {
    const path = location.pathname;
    if (path.includes('report')) {
      return {
        title: 'Waste Reporting Portal Coming Soon',
        tag: 'Upcoming: Citizen Module',
        icon: <Camera size={36} />,
        description: 'The digital photo upload and device geolocation (latitude and longitude) submission module is currently under active development as part of our upcoming citizen portal release.'
      };
    }
    if (path.includes('track')) {
      return {
        title: 'Complaint Tracking Portal Coming Soon',
        tag: 'Upcoming: Public Tracking',
        icon: <Search size={36} />,
        description: 'Real-time complaint tracking with municipal case IDs and resolution verification timelines will be available in the upcoming platform release.'
      };
    }
    if (path.includes('admin')) {
      return {
        title: 'Authority & Admin Portal Coming Soon',
        tag: 'Municipal Administration',
        icon: <ShieldCheck size={36} />,
        description: 'The administrative dashboard for verifying citizen evidence, prioritizing biomedical hazards, and dispatching field workers is in development.'
      };
    }
    if (path.includes('worker')) {
      return {
        title: 'Field Worker Portal Coming Soon',
        tag: 'Field Operations',
        icon: <MapPin size={36} />,
        description: 'The field sanitation worker app for route navigation, task checklist, and cleanup photo upload is in development.'
      };
    }
    return {
      title: 'Portal Coming Soon',
      tag: 'Smart Waste Management System',
      icon: <Clock size={36} />,
      description: 'This feature is part of the upcoming platform release for the Smart Waste Management System.'
    };
  };

  const details = getRouteDetails();
  const title = customTitle || details.title;
  const description = customMessage || details.description;

  return (
    <div className="coming-soon-page">
      <div className="container">
        <div className="coming-soon-card">
          <div className="coming-soon-badge">{details.tag}</div>
          <div className="coming-soon-icon-box">
            {details.icon}
          </div>
          <h1 className="coming-soon-title">{title}</h1>
          <p className="coming-soon-description">{description}</p>

          <div className="coming-soon-info-grid">
            <div className="coming-soon-info-item">
              <span className="info-item-label">Platform Status</span>
              <span className="info-item-val">Public Portal Active</span>
            </div>
            <div className="coming-soon-info-item">
              <span className="info-item-label">Target Waste Types</span>
              <span className="info-item-val">Biomedical & Industrial</span>
            </div>
            <div className="coming-soon-info-item">
              <span className="info-item-label">Technology</span>
              <span className="info-item-val">Device Geolocation + Image Evidence</span>
            </div>
          </div>

          <div className="coming-soon-actions">
            <Button to="/" variant="primary" icon={<ArrowLeft size={18} />}>
              Back to Home
            </Button>
            <Button to="/how-it-works" variant="outline">
              Read How It Works
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
