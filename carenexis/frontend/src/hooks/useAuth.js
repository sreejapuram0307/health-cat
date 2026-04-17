// Lightweight auth helper — reads from localStorage
export function useAuth() {
  const token = localStorage.getItem('token');
  const user  = (() => {
    try { return JSON.parse(localStorage.getItem('user')); }
    catch { return null; }
  })();

  const isAuthenticated = !!token && !!user;

  return { token, user, isAuthenticated, role: user?.role || null };
}
