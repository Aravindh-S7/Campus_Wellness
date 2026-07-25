import * as admin from 'firebase-admin';
import { config } from './env';

let initialized = false;

export function getFirebaseAdmin(): admin.app.App {
  if (!initialized) {
    const serviceAccountPath = config.firebaseServiceAccountPath;
    if (!serviceAccountPath) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_PATH not set');
    }
    // In production, use: admin.initializeApp({ credential: admin.credential.cert(serviceAccountPath) });
    // For development without the service account file, use a mock:
    try {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccountPath),
      });
      initialized = true;
    } catch (err) {
      console.warn('[Firebase] Service account not found — push notifications disabled. Error:', (err as Error).message);
      // Return a mock app that logs instead of sending
      admin.initializeApp({ projectId: 'campus-wellness-dev' });
      initialized = true;
    }
  }
  return admin.app();
}
