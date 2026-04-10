'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProductForm from '@/components/ProductForm';
import ProductList from '@/components/ProductList';
import RequestManagement from '@/components/RequestManagement';

export default function AdminDashboard() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const adminSession = localStorage.getItem('admin');
        if (adminSession) {
          // Handle both old format ('true') and new format (JSON object)
          if (adminSession === 'true') {
            // Migrate old format to new format
            const newSession = {
              loggedIn: true,
              timestamp: Date.now(),
              deviceId: navigator.userAgent
            };
            localStorage.setItem('admin', JSON.stringify(newSession));
          } else {
            const session = JSON.parse(adminSession);
            if (!session.loggedIn) {
              router.push('/admin');
            }
          }
        } else {
          router.push('/admin');
        }
      } catch (err) {
        // If parsing fails, clear and redirect
        localStorage.removeItem('admin');
        router.push('/admin');
      }
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('admin');
    router.push('/admin');
  };

  return (
    <div className="min-h-screen bg-black text-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-neon-green glow">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>

        <div className="space-y-12">
          {/* Product Management */}
          <div>
            <h2 className="text-2xl font-bold text-neon-green mb-6">Product Management</h2>
            <ProductForm />
            <ProductList />
          </div>

          {/* Request Management */}
          <div>
            <RequestManagement />
          </div>
        </div>
      </div>
    </div>
  );
}