import admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';

const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

function getServiceAccount() {
  // Try environment variable first
  if (serviceAccountKey) {
    try {
      return JSON.parse(serviceAccountKey);
    } catch (e) {
      console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY:', e);
      return undefined;
    }
  }

  // Try loading from file path
  if (serviceAccountPath) {
    try {
      const filePath = path.resolve(process.cwd(), serviceAccountPath);
      const fileContent = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(fileContent);
    } catch (e) {
      console.error('Failed to load FIREBASE_SERVICE_ACCOUNT_PATH:', e);
      return undefined;
    }
  }

  return undefined;
}

const serviceAccount = getServiceAccount();
let credential;

try {
  if (serviceAccount) {
    credential = admin.credential.cert(serviceAccount);
  } else {
    credential = admin.credential.applicationDefault();
  }
} catch (e) {
  console.warn('Firebase Admin credential initialization failed (will try default):', e);
  try {
    credential = admin.credential.applicationDefault();
  } catch (fallbackError) {
    console.error('Firebase Admin: No credentials available', fallbackError);
  }
}

if (!admin.apps.length && credential) {
  try {
    admin.initializeApp({
      credential,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
  } catch (e) {
    console.error('Firebase Admin init error:', e);
  }
}

export const adminDb = admin.firestore();
export const adminStorage = admin.storage();
