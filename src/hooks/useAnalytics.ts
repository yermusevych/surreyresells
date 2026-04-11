'use client';

import { useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';

interface AnalyticsEvent {
  type: 'page_view' | 'product_view' | 'search' | 'contact_click' | 'admin_login' | 'admin_action';
  page?: string;
  productId?: string;
  searchTerm?: string;
  action?: string;
  metadata?: Record<string, any>;
}

export function useAnalytics() {
  const pathname = usePathname();

  const trackEvent = useCallback(async (event: AnalyticsEvent) => {
    try {
      const sessionId = localStorage.getItem('analytics_session') ||
        (() => {
          const newId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          localStorage.setItem('analytics_session', newId);
          return newId;
        })();

      const userId = localStorage.getItem('analytics_user') ||
        (() => {
          const newId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          localStorage.setItem('analytics_user', newId);
          return newId;
        })();

      const payload = {
        ...event,
        sessionId,
        userId,
        timestamp: new Date().toISOString(),
        page: event.page || pathname,
      };

      await fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }, [pathname]);

  // Track page views automatically
  useEffect(() => {
    trackEvent({ type: 'page_view' });
  }, [pathname, trackEvent]);

  return { trackEvent };
}