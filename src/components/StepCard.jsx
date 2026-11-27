import React from 'react';
import './StepCard.css';

export default function StepCard({
  stepNumber,
  title,
  subtitle,
  description,
  icon,
  isLast = false
}) {
  return (
    <div className={`step-card ${isLast ? 'step-card-last' : ''}`}>
      <div className="step-card-indicator">
        <div className="step-number-bubble">0{stepNumber}</div>
        {!isLast && <div className="step-connector-line" />}
      </div>
      <div className="step-card-content">
        <div className="step-icon-wrapper">
          {icon}
        </div>
        <div className="step-header">
          {subtitle && <span className="step-subtitle">{subtitle}</span>}
          <h3 className="step-title">{title}</h3>
        </div>
        <p className="step-desc">{description}</p>
      </div>
    </div>
  );
}
