import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';

// Simple language filter - can be expanded with more sophisticated filtering
const PROFANITY_WORDS = [
  'fuck', 'shit', 'damn', 'bitch', 'asshole', 'bastard', 'crap', 'piss',
  'dick', 'cock', 'pussy', 'cunt', 'fag', 'nigger', 'chink', 'spic',
  'kike', 'wetback', 'gook', 'coon', 'jap', 'wop', 'dago', 'mick'
];

function containsProfanity(text: string): boolean {
  const lowerText = text.toLowerCase();
  return PROFANITY_WORDS.some(word => lowerText.includes(word));
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { content, author } = body;

    if (!content || typeof content !== 'string') {
      return NextResponse.json({ error: 'Comment content is required' }, { status: 400 });
    }

    if (!author || !['user', 'admin'].includes(author)) {
      return NextResponse.json({ error: 'Valid author is required' }, { status: 400 });
    }

    const docRef = adminDb.collection('requests').doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    const commentId = Date.now().toString();
    const newComment = {
      id: commentId,
      content: content.trim(),
      author,
      createdAt: new Date().toISOString(),
      isFiltered: containsProfanity(content)
    };

    const currentComments = doc.data()?.comments || [];
    const updatedComments = [...currentComments, newComment];

    await docRef.update({
      comments: updatedComments,
      updatedAt: new Date(),
    });

    return NextResponse.json(newComment, { status: 201 });
  } catch (error) {
    console.error('Error adding comment:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to add comment' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const commentId = url.searchParams.get('commentId');

    if (!commentId) {
      return NextResponse.json({ error: 'Comment ID is required' }, { status: 400 });
    }

    const docRef = adminDb.collection('requests').doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    const currentComments = doc.data()?.comments || [];
    const updatedComments = currentComments.filter((comment: any) => comment.id !== commentId);

    await docRef.update({
      comments: updatedComments,
      updatedAt: new Date(),
    });

    return NextResponse.json({ message: 'Comment deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete comment' },
      { status: 500 }
    );
  }
}