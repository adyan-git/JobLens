const backendBaseUrl =
  import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// Render's free tier sleeps after 15 idle minutes, so stop trusting the last contact before that.
const AWAKE_FOR_MS = 10 * 60 * 1000;
const GIVE_UP_AFTER_MS = 2 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 75 * 1000;

let lastContactAt = 0;
let wakeInProgress = null;

async function pingBackend(timeoutMs) {
  try {
    // Keep this free of custom headers so it doesn't trigger a CORS preflight.
    const response = await fetch(`${backendBaseUrl}/`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function pingUntilAwake() {
  const giveUpAt = Date.now() + GIVE_UP_AFTER_MS;
  let delay = 3000;

  while (navigator.onLine && Date.now() < giveUpAt) {
    const timeoutMs = Math.min(REQUEST_TIMEOUT_MS, giveUpAt - Date.now());
    if (await pingBackend(timeoutMs)) {
      lastContactAt = Date.now();
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, delay));
    delay = Math.min(delay * 2, 10000);
  }
}

export async function wakeBackend() {
  if (Date.now() - lastContactAt < AWAKE_FOR_MS) return;

  if (!wakeInProgress) {
    wakeInProgress = pingUntilAwake().finally(() => {
      wakeInProgress = null;
    });
  }
  await wakeInProgress;
}

// Only the ping is retried. Retrying a register request could create the account
// and then report that the email is already taken.
export async function fetchWhenAwake(path, options) {
  await wakeBackend();

  const response = await fetch(`${backendBaseUrl}${path}`, {
    ...options,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  }).catch(() => null);

  if (!response || [429, 502, 503, 504].includes(response.status)) {
    lastContactAt = 0;
    throw new Error("Couldn't reach the server. Please try again in a moment.");
  }

  lastContactAt = Date.now();
  return response;
}
