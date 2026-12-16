import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

/**
 * Consistent "BACK" button for section/collection pages that returns the user
 * to the originating homepage section (using location state or sessionStorage),
 * or falls back to browser history / home.
 */
export default function SectionBackButton({ defaultSection = '', className = '' }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    let storedSection = '';
    try {
      storedSection = sessionStorage.getItem('urvaah_home_last_section') || '';
    } catch {
      storedSection = '';
    }

    const targetSection = location.state?.fromSection || storedSection || defaultSection;

    try {
      sessionStorage.setItem('urvaah_home_should_restore', 'true');
      if (targetSection) {
        sessionStorage.setItem('urvaah_home_last_section', targetSection);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }

    if (targetSection) {
      navigate(`/#${targetSection}`);
      return;
    }

    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
      return;
    }

    navigate('/');
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`inline-flex items-center gap-2 text-xs font-sans font-semibold tracking-[0.2em] uppercase text-brand-dark hover:opacity-70 transition-opacity cursor-pointer ${className}`}
    >
      <ArrowLeft className="w-4 h-4" />
      <span>BACK</span>
    </button>
  );
}
