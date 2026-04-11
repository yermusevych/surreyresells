'use client';

import { useAnalytics } from '@/hooks/useAnalytics';

export default function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  useAnalytics(); // This will track page views automatically
  return <>{children}</>;
}