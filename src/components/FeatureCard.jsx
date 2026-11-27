import React from 'react';
import './FeatureCard.css';

export default function FeatureCard({
  icon,
  title,
  description,
  badge = null,
  highlight = false,
  className = ''
}) {
  return (
    <div className={`feature-card ${highlight ? 'feature-card-highlight' : ''} ${className}`}>
      <div className="feature-card-header">
        <div className="feature-icon-box">
          {icon}
        </div>
        {badge && <span className="feature-badge">{badge}</span>}
      </div>
      <h3 className="feature-card-title">{title}</h3>
      <p className="feature-card-desc">{description}</p>
    </div>
  );
}
