import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';

export async function GET(request: NextRequest, { params }: { params: Promise<{ [key: string]: string }> }) {
  const { id } = await params;
  try {
    const docRef = adminDb.collection('products').doc(id);
    const docSnap = await docRef.get();
    if (docSnap.exists) {
      return NextResponse.json({ id: docSnap.id, ...docSnap.data() });
    }
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ [key: string]: string }> }) {
  const { id } = await params;
  try {
    const body = await request.json();
    const docRef = adminDb.collection('products').doc(id);
    await docRef.update({ ...body, updatedAt: new Date() });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ [key: string]: string }> }) {
  const { id } = await params;
  try {
    const docRef = adminDb.collection('products').doc(id);
    await docRef.delete();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
