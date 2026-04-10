import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';

export async function GET() {
  try {
    const requestsRef = adminDb.collection('requests');
    const snapshot = await requestsRef.orderBy('createdAt', 'desc').get();

    const requests = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
    }));

    return NextResponse.json(requests, { status: 200 });
  } catch (error) {
    console.error('Error fetching requests:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch requests' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, contactInfo } = body;

    if (!name || !description) {
      return NextResponse.json({ error: 'Name and description are required' }, { status: 400 });
    }

    const requestsRef = adminDb.collection('requests');
    const newRequest = {
      name: name.trim(),
      description: description.trim(),
      contactInfo: contactInfo?.trim() || '',
      createdAt: new Date(),
      status: 'active', // active, fulfilled, closed
    };

    const docRef = await requestsRef.add(newRequest);

    return NextResponse.json(
      {
        id: docRef.id,
        ...newRequest,
        createdAt: newRequest.createdAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating request:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create request' },
      { status: 500 }
    );
  }
}