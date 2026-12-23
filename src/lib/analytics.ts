import { logEvent } from 'firebase/analytics';
import { getFirebaseAnalytics } from './firebase';

type EventParams = Record<string, string | number | boolean | undefined>;

export function trackEvent(name: string, params?: EventParams): void {
  void getFirebaseAnalytics().then((analytics) => {
    if (!analytics) return;
    try {
      logEvent(analytics, name, params);
    } catch {
      // Ignore analytics errors (blocked by extensions, offline, etc.)
    }
  });
}
