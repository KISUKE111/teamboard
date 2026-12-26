// Remembers who is logged in, also after the page is refreshed.
const TOKEN_KEY = 'teamboard_token';
const USER_KEY = 'teamboard_user';

export function saveSession({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token);
  saveUser(user);
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Only used to show or hide buttons. The server checks every permission again.
export function getUser() {
  return JSON.parse(localStorage.getItem(USER_KEY));
}
