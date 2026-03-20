'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Call this hook at the top of any admin page.
 * If the ih_admin_session cookie is not valid, redirects to /admin (password gate).
 */
export function useAdminAuth() {
  const router = useRouter();

  useEffect(() => {
    fetch('/api/admin/auth', { method: 'GET' })
      .then(r => r.json())
      .then(data => {
        if (!data.admin) router.replace('/admin');
      })
      .catch(() => router.replace('/admin'));
  }, [router]);
}
