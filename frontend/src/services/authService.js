import { fetchWhenAwake } from './backendWake';

function errorMessageFor(response, data, fallback) {
  if (response.status >= 500) {
    return 'Something went wrong on the server. Please try again.';
  }
  return data.message || `${fallback} (${response.status})`;
}

export async function register(name, email, password) {
  const response = await fetchWhenAwake('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(errorMessageFor(response, data, 'Register failed'));
  }
  return data;
}

export async function login(email, password) {
  const response = await fetchWhenAwake('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(errorMessageFor(response, data, 'Login failed'));
  }
  return data;
}
