import { getFirebaseAdmin } from '../config/firebase';
import { queryOne } from '../config/database';

export async function sendPushNotification(
  anonymousId: string,
  title: string,
  body: string,
  data: Record<string, string> = {}
): Promise<boolean> {
  const profile = await queryOne<{ fcm_token: string | null }>(
    'SELECT fcm_token FROM anonymous_profiles WHERE id = $1',
    [anonymousId]
  );

  if (!profile?.fcm_token) {
    console.log(`[FCM] No token for ${anonymousId} — notification skipped`);
    return false;
  }

  try {
    const app = getFirebaseAdmin();
    await app.messaging().send({
      token: profile.fcm_token,
      notification: { title, body },
      data,
      android: { priority: 'high' },
    });
    console.log(`[FCM] Notification sent to ${anonymousId}`);
    return true;
  } catch (err) {
    console.error(`[FCM] Failed to send to ${anonymousId}:`, (err as Error).message);
    return false;
  }
}

export async function storeFcmToken(anonymousId: string, token: string): Promise<void> {
  await queryOne(
    'UPDATE anonymous_profiles SET fcm_token = $1 WHERE id = $2',
    [token, anonymousId]
  );
}
