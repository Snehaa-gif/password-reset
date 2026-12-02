// Remembers the logged-in user for this browser tab only
const KEY = "keysafe-user";

export const saveUser = (user) => sessionStorage.setItem(KEY, JSON.stringify(user));
export const clearUser = () => sessionStorage.removeItem(KEY);
export function getUser() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}
