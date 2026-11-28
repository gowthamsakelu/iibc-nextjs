'use client';

import { useEffect } from 'react';

export default function LogoutPage() {
  useEffect(() => {
    fetch('/api/logout', { method: 'POST' })
      .catch(() => {})
      .finally(() => {
        window.location.href = '/login?logged_out=1';
      });
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Plus Jakarta Sans, sans-serif', color: '#64748B' }}>
      Signing out securely...
    </div>
  );
}
