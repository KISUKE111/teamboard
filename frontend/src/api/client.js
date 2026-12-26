import axios from 'axios';
import { clearSession, getToken } from './session.js';

const BLOCKED_CODE = 40302; // the same number as in backend/src/middleware/auth.js

const client = axios.create({ baseURL: '/api' });

// Runs before every request: add the token.
client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// When a download fails, Axios gives us the JSON error message as a blob too.
async function readErrorBody(data) {
  if (!(data instanceof Blob)) {
    return data;
  }
  try {
    return JSON.parse(await data.text());
  } catch {
    return null;
  }
}

// Runs after every answer.
client.interceptors.response.use(
  // The server sends { code, message, data }. Our pages only need data.
  // A downloaded file (a "blob") is not JSON, so we return it as it is.
  (response) => (response.data instanceof Blob ? response.data : response.data.data),
  async (error) => {
    const status = error.response?.status;
    const body = await readErrorBody(error.response?.data);

    // The token expired or the user was blocked: back to the login page.
    // Without a token we are already logging in, so we only show the message.
    if (getToken() && (status === 401 || body?.code === BLOCKED_CODE)) {
      clearSession();
      window.location.assign('/login');
    }
    return Promise.reject(new Error(body?.message || 'Cannot reach the server, please try again'));
  }
);

export default client;
