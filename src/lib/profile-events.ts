export const PROFILE_UPDATED_EVENT = 'ielts-profile-updated';

export interface ProfileUpdateDetail {
  full_name?: string | null;
}

export function broadcastProfileUpdated(detail: ProfileUpdateDetail): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(
      new CustomEvent<ProfileUpdateDetail>(PROFILE_UPDATED_EVENT, { detail })
    );
  } catch {
    // ignore dispatch failures
  }
}

export function subscribeProfileUpdated(
  callback: (detail: ProfileUpdateDetail) => void
): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: Event) => {
    const customEvent = event as CustomEvent<ProfileUpdateDetail>;
    callback(customEvent.detail || {});
  };
  window.addEventListener(PROFILE_UPDATED_EVENT, handler);
  return () => window.removeEventListener(PROFILE_UPDATED_EVENT, handler);
}
