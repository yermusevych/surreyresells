'use client';

import { useState } from 'react';
import RequestForm from '@/components/RequestForm';
import RequestList from '@/components/RequestList';

export default function RequestsPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleRequestAdded = () => {
    setRefreshTrigger(prev => prev + 1); // Trigger refresh
  };

  return (
    <div className="min-h-screen bg-black text-white py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-neon-green glow mb-4">Item Requests</h1>
          <p className="text-xl text-gray-300 mb-8">
            Can't find what you're looking for? Post a request and we'll try to help!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Request Form */}
          <div className="lg:col-span-1">
            <RequestForm onRequestAdded={handleRequestAdded} />
          </div>

          {/* Request List */}
          <div className="lg:col-span-2">
            <RequestList refreshTrigger={refreshTrigger} />
          </div>
        </div>
      </div>
    </div>
  );
}