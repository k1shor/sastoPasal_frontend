// Auth cookie shared by the browser (login / sign out) and the server layout guard.
// The Express login controller returns the JWT in the response body and sets no
// cookie, so the browser writes it here. A JavaScript-written cookie cannot be
// httpOnly; for an httpOnly cookie the backend must set it with cookie-parser and
// the frontend must call the API with credentials instead.
export const AUTH_COOKIE = 'sp_token';

// Matches the backend JWT lifetime: jwt.sign(..., { expiresIn: '7d' }).
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

// remember: true keeps the cookie for the full JWT lifetime (7d); false makes it a
// session cookie that disappears when the browser closes.
export function setAuthCookie(token, remember = false) {
  if (typeof document === 'undefined' || !token) return;

  const maxAge = remember ? `; max-age=${MAX_AGE_SECONDS}` : '';
  document.cookie = `${AUTH_COOKIE}=${encodeURIComponent(token)}; path=/${maxAge}; samesite=lax`;
}

export function clearAuthCookie() {
  if (typeof document === 'undefined') return;

  document.cookie = `${AUTH_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
