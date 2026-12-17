
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function apiRequest(
  endpoint,
  { method = 'GET', body, token } = {}
) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      'Unable to connect to the server. Please check your connection.'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || 'Something went wrong. Please try again.'
    );

    error.status = response.status;
    error.details = data.errors || [];

    throw error;
  }

  return data;
}

export const authApi = {
  login: (credentials) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    }),

  getProfile: (token) =>
    apiRequest('/auth/me', { token }),
};

export const leaveApi = {
  getAll: (token, filters = {}) => {
    const params = new URLSearchParams(filters);
    const query = params.toString();

    return apiRequest(`/leaves${query ? `?${query}` : ''}`, {
      token,
    });
  },

  getSummary: (token) =>
    apiRequest('/leaves/summary', { token }),

  create: (token, leaveData) =>
    apiRequest('/leaves', {
      method: 'POST',
      body: leaveData,
      token,
    }),

  updateStatus: (token, id, status) =>
    apiRequest(`/leaves/${id}/status`, {
      method: 'PATCH',
      body: { status },
      token,
    }),
};
