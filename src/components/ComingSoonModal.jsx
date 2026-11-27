import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Clock, ArrowRight, ShieldCheck } from 'lucide-react';
import Button from './Button';
import './ComingSoonModal.css';

export default function ComingSoonModal({ isOpen, onClose, featureName = 'Feature' }) {
  const navigate = useNavigate();

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLearnMore = () => {
    onClose();
    navigate('/how-it-works');
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        <div className="modal-icon-badge">
          <Clock size={28} />
        </div>

        <h3 className="modal-title">{featureName} Coming Soon</h3>
        <p className="modal-description">
          This feature is part of the upcoming platform release for the <strong>Smart Waste Management System</strong>.
        </p>

        <div className="modal-info-box">
          <ShieldCheck size={18} className="modal-info-icon" />
          <span>
            Citizen reporting, authority verification, and field-worker dispatch modules are currently scheduled for the next release phase.
          </span>
        </div>

        <div className="modal-actions">
          <Button variant="primary" fullWidth onClick={handleLearnMore} icon={<ArrowRight size={18} />} iconPosition="right">
            See How It Works
          </Button>
          <Button variant="outline" fullWidth onClick={onClose}>
            Back to Website
          </Button>
        </div>
      </div>
    </div>
  );
}
