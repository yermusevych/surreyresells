import { NextRequest, NextResponse } from 'next/server';
import { adminStorage } from '@/lib/firebaseAdmin';
import { randomBytes } from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    const uploadedUrls: string[] = [];

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        return NextResponse.json({ error: 'Only image files are allowed' }, { status: 400 });
      }

      const buffer = await file.arrayBuffer();
      const fileExtension = file.name.split('.').pop() || 'jpg';
      const randomId = randomBytes(8).toString('hex');
      const fileName = `products/${randomId}-${Date.now()}.${fileExtension}`;
      const bucket = adminStorage.bucket();
      const fileRef = bucket.file(fileName);

      await fileRef.save(Buffer.from(buffer), {
        metadata: {
          contentType: file.type,
        },
      });

      // Generate signed URL that doesn't expire
      const [publicUrl] = await fileRef.getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + 365 * 24 * 60 * 60 * 1000, // 1 year
      });

      uploadedUrls.push(publicUrl);
    }

    return NextResponse.json({ urls: uploadedUrls }, { status: 200 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Upload failed' },
      { status: 500 }
    );
  }
}
