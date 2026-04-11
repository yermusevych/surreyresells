'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ProductForm from '@/components/ProductForm';
import ProductList from '@/components/ProductList';
import RequestManagement from '@/components/RequestManagement';
import AnalyticsDashboard from '@/components/AnalyticsDashboard';

type TabType = 'products' | 'requests' | 'analytics';

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('products');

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

  const tabs = [
    { id: 'products' as TabType, label: 'Products', icon: '📦' },
    { id: 'requests' as TabType, label: 'Requests', icon: '💬' },
    { id: 'analytics' as TabType, label: 'Analytics', icon: '📊' },
  ];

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

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-8 bg-gray-900/50 p-1 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md font-medium transition ${
                activeTab === tab.id
                  ? 'bg-neon-green text-black'
                  : 'text-gray-300 hover:text-white hover:bg-gray-800'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="space-y-12">
          {activeTab === 'products' && (
            <div>
              <h2 className="text-2xl font-bold text-neon-green mb-6">Product Management</h2>
              <ProductForm />
              <ProductList />
            </div>
          )}

          {activeTab === 'requests' && (
            <div>
              <RequestManagement />
            </div>
          )}

          {activeTab === 'analytics' && (
            <div>
              <AnalyticsDashboard />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}