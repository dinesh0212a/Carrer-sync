import React, { useState, useCallback } from 'react';

let addToastFn = null;

export function useToast() {
  const toast = useCallback((msg, type = 'info') => {
    if (addToastFn) addToastFn(msg, type);
  }, []);
  return toast;
}

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  addToastFn = (msg, type) => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
  };

  const icons = { success: '✓', error: '✕', info: 'ℹ' };

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span style={{ fontWeight: 700, fontSize: 14 }}>{icons[t.type]}</span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}
