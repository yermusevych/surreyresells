'use client';

import { useState } from 'react';
import { Toast } from './Modal';

type ToastType = 'success' | 'error' | 'warning' | 'info';

export function useToast() {
  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: ToastType;
  }>({ show: false, message: '', type: 'info' });

  const showToast = (message: string, type: ToastType = 'info') => {
    setToast({ show: true, message, type });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, show: false }));
  };

  const ToastPortal = () => {
    if (!toast.show) return null;
    return <Toast message={toast.message} type={toast.type} onClose={hideToast} />;
  };

  return { showToast, hideToast, ToastPortal };
}
