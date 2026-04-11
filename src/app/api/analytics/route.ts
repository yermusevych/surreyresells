import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';

// Track page views
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { page, userAgent, referrer, sessionId, userId, productId, timestamp } = body;

    const analyticsData = {
      type: 'page_view',
      page,
      userAgent: userAgent || request.headers.get('user-agent') || 'unknown',
      referrer: referrer || null,
      sessionId,
      userId: userId || null,
      productId: productId || null,
      timestamp: timestamp || new Date().toISOString(),
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
    };

    await adminDb.collection('analytics').add(analyticsData);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error tracking analytics:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to track analytics' },
      { status: 500 }
    );
  }
}

// Get analytics data
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';
    const days = parseInt(searchParams.get('days') || '30');
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    let query = adminDb.collection('analytics')
      .where('timestamp', '>=', startDate.toISOString())
      .orderBy('timestamp', 'desc');

    if (type !== 'all') {
      query = query.where('type', '==', type);
    }

    const snapshot = await query.limit(10000).get();
    const analytics = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      timestamp: doc.data().timestamp,
    }));

    return NextResponse.json(analytics, { status: 200 });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}