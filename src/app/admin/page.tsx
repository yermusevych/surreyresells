'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAnalytics } from '@/hooks/useAnalytics';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { trackEvent } = useAnalytics();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const adminSession = localStorage.getItem('admin');
    if (!adminSession) return;

    if (adminSession === 'true') {
      router.push('/admin/dashboard');
      return;
    }

    try {
      const session = JSON.parse(adminSession);
      if (session?.loggedIn) {
        router.push('/admin/dashboard');
      }
    } catch {
      // If storage is corrupted, clear it so login can proceed normally
      localStorage.removeItem('admin');
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simple admin credentials check
    if (email === 'admin' && password === 'password') {
      try {
        // Store admin session with timestamp
        const adminSession = {
          loggedIn: true,
          timestamp: Date.now(),
          deviceId: navigator.userAgent // Basic device fingerprinting
        };
        localStorage.setItem('admin', JSON.stringify(adminSession));

        // Track successful admin login
        trackEvent({
          type: 'admin_login',
          action: 'login_success',
          metadata: {
            deviceId: navigator.userAgent,
            timestamp: new Date().toISOString()
          }
        });

        router.push('/admin/dashboard');
      } catch (err) {
        setError('Failed to save login session');
      }
    } else {
      // Track failed login attempt
      trackEvent({
        type: 'admin_login',
        action: 'login_failed',
        metadata: {
          attemptedUsername: email,
          deviceId: navigator.userAgent,
          timestamp: new Date().toISOString()
        }
      });
      setError('Invalid credentials');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <form onSubmit={handleLogin} className="bg-gray-900/50 backdrop-blur-sm border border-neon-green/20 p-8 rounded-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-neon-green glow mb-6 text-center">Admin Login</h1>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <input
          type="text"
          placeholder="Username"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="w-full mb-4 p-3 bg-gray-800 border border-neon-green/20 rounded text-white"
          required
          disabled={loading}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className="w-full mb-6 p-3 bg-gray-800 border border-neon-green/20 rounded text-white"
          required
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-neon-green text-black py-3 rounded font-semibold hover:bg-opacity-80 transition disabled:opacity-50"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
        <p className="text-gray-400 text-sm mt-4 text-center">
          Your login will be remembered on this device
        </p>
      </form>
    </div>
  );
}