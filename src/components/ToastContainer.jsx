import React from 'react';
import { useFX } from '../context/FXContext';

export default function ToastContainer() {
  const { toasts } = useFX();

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          <span className="toast-icon">
            {toast.type === 'success' ? '✅' : toast.type === 'warning' ? '⚠️' : '❌'}
          </span>
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
