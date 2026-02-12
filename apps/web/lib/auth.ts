const KEY = "otp_token";

export function setToken(token: string) {
  localStorage.setItem(KEY, token);
  window.dispatchEvent(new Event("auth-changed")); // 🔥 important
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(KEY);
}

export function clearToken() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("auth-changed")); // 🔥 important
}
