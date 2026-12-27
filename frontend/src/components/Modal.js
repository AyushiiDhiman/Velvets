import React, { useEffect, useRef } from 'react';
import Icon from './Icons';
import './Modal.css';

/** Shared dialog shell: backdrop click + Escape close, focus moves inside, background scroll locked. */
const Modal = ({ onClose, title, children, wide = false, labelledBy = 'modal-title' }) => {
  const ref = useRef(null);

  useEffect(() => {
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className={`modal glass ${wide ? 'modal-wide' : ''}`}
        role="dialog" aria-modal="true" aria-labelledby={labelledBy}
        tabIndex={-1} ref={ref}
      >
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        {title && <h2 id={labelledBy} className="modal-title">{title}</h2>}
        {children}
      </div>
    </div>
  );
};

export default Modal;
