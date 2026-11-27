import React from 'react';
import './RoleCard.css';

export default function RoleCard({
  role,
  title,
  tagline,
  description,
  icon,
  features = []
}) {
  return (
    <div className="role-card">
      <div className="role-header">
        <div className="role-icon-box">
          {icon}
        </div>
        <div>
          <span className="role-tag">{role}</span>
          <h3 className="role-title">{title}</h3>
        </div>
      </div>
      <p className="role-tagline">"{tagline}"</p>
      {description && <p className="role-description">{description}</p>}
      {features.length > 0 && (
        <ul className="role-feature-list">
          {features.map((item, idx) => (
            <li key={idx} className="role-feature-item">
              <span className="check-bullet">✓</span> {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
