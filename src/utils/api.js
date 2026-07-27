const API_BASE = '/.netlify/functions';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('auth_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_BASE}/${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

export const api = {
  login: (email, password) =>
    request('login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  logout: () =>
    request('logout', { method: 'POST' }),

  me: () =>
    request('me'),

  getCollections: () =>
    request('collections'),

  getData: ({ collection, page = 1, limit = 50, search = '', sort = '_id', order = 'desc' }) => {
    const params = new URLSearchParams({
      collection,
      page: String(page),
      limit: String(limit),
      sort,
      order
    });
    if (search) params.append('search', search);
    return request(`data?${params.toString()}`);
  },

  poll: ({ collection, since }) => {
    const params = new URLSearchParams({ collection });
    if (since) params.append('since', since);
    return request(`poll?${params.toString()}`);
  },

  delete: (collection, id) => {
    const params = new URLSearchParams({ collection, id });
    return request(`data?${params.toString()}`, { method: 'DELETE' });
  }
};

export default api;