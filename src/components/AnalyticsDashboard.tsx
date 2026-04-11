'use client';

import { useState, useEffect } from 'react';
import { useAnalytics } from '@/hooks/useAnalytics';

interface AnalyticsData {
  id: string;
  type: string;
  page: string;
  userAgent: string;
  referrer: string | null;
  sessionId: string;
  userId: string | null;
  productId: string | null;
  timestamp: string;
  ip: string;
  searchTerm?: string;
  action?: string;
  metadata?: Record<string, any>;
}

interface AnalyticsSummary {
  totalVisitors: number;
  uniqueVisitors: number;
  totalPageViews: number;
  topPages: Array<{ page: string; views: number }>;
  topProducts: Array<{ productId: string; views: number; name?: string }>;
}

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState(30);
  const { trackEvent } = useAnalytics();

  useEffect(() => {
    trackEvent({ type: 'admin_action', action: 'viewed_analytics' });
  }, [trackEvent]);

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/analytics?days=${timeRange}`);
      const data: AnalyticsData[] = await response.json();
      setAnalytics(data);
      setSummary(calculateSummary(data));
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSummary = (data: AnalyticsData[]): AnalyticsSummary => {
    const uniqueSessions = new Set(data.map(d => d.sessionId));
    const uniqueUsers = new Set(data.filter(d => d.userId).map(d => d.userId));

    // Page view stats
    const pageViews = data.filter(d => d.type === 'page_view');
    const pageViewCounts = pageViews.reduce((acc, view) => {
      acc[view.page] = (acc[view.page] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Product view stats
    const productViews = data.filter(d => d.type === 'product_view' && d.productId);
    const productViewCounts = productViews.reduce((acc, view) => {
      if (view.productId) {
        acc[view.productId] = (acc[view.productId] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    return {
      totalVisitors: uniqueSessions.size,
      uniqueVisitors: uniqueUsers.size,
      totalPageViews: pageViews.length,
      topPages: Object.entries(pageViewCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([page, views]) => ({ page, views })),
      topProducts: Object.entries(productViewCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([productId, views]) => ({ productId, views })),
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!summary) {
    return <div className="p-6">Error loading analytics data</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Analytics Dashboard</h1>

        {/* Time Range Selector */}
        <div className="flex gap-2 mb-6">
          {[7, 30, 90].map(days => (
            <button
              key={days}
              onClick={() => setTimeRange(days)}
              className={`px-4 py-2 rounded-lg ${
                timeRange === days
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {days === 90 ? '3 Months' : `${days} Days`}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Visitors</h3>
          <p className="text-3xl font-bold text-blue-600">{summary.totalVisitors.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Unique Users</h3>
          <p className="text-3xl font-bold text-green-600">{summary.uniqueVisitors.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Page Views</h3>
          <p className="text-3xl font-bold text-purple-600">{summary.totalPageViews.toLocaleString()}</p>
        </div>
      </div>

      {/* Top Pages and Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Top Pages */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Top Pages</h3>
          <div className="space-y-3">
            {summary.topPages.map((page, index) => (
              <div key={page.page} className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-500 w-6">#{index + 1}</span>
                  <span className="text-sm text-gray-900 ml-2">{page.page}</span>
                </div>
                <span className="text-sm font-semibold text-blue-600">{page.views}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Most Viewed Products</h3>
          <div className="space-y-3">
            {summary.topProducts.map((product, index) => (
              <div key={product.productId} className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-500 w-6">#{index + 1}</span>
                  <span className="text-sm text-gray-900 ml-2">Product {product.productId}</span>
                </div>
                <span className="text-sm font-semibold text-green-600">{product.views} views</span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}