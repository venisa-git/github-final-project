const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '');
const STORAGE_KEY = 'smart_campus_auth_v1';

export function loadStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { token: '', user: null };
  } catch {
    return { token: '', user: null };
  }
}

export function saveStoredAuth(auth) {
  try {
    if (!auth?.token || !auth?.user) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
    }
  } catch {
    // Ignore storage quota errors
  }
}

async function apiRequest(path, { method = 'GET', token = '', body } = {}) {
  if (!API_BASE_URL) {
    throw new Error('NO_API');
  }
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(5000)
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error?.message || `Request failed (${res.status})`);
  }
  return payload;
}

export async function loginRequest({ email, password }) {
  try {
    return await apiRequest('/api/v1/auth/login', {
      method: 'POST',
      body: { email, password }
    });
  } catch (err) {
    if (err.message === 'NO_API') {
      // Local demo fallback when VITE_API_BASE_URL is not configured
      const isAdmin = email.toLowerCase().includes('admin');
      return {
        token: 'local-demo-token',
        user: {
          id: 'local-user',
          name: isAdmin ? 'Campus Admin (Local)' : email.split('@')[0] || 'Student',
          email: email.toLowerCase(),
          role: isAdmin ? 'admin' : 'student',
          favorites: []
        }
      };
    }
    throw err;
  }
}

export async function registerRequest({ name, email, password, role, adminKey }) {
  try {
    return await apiRequest('/api/v1/auth/register', {
      method: 'POST',
      body: { name, email, password, role, adminKey }
    });
  } catch (err) {
    if (err.message === 'NO_API') {
      const assignedRole = role === 'admin' && adminKey === 'aiet-campus-admin' ? 'admin' : 'student';
      if (role === 'admin' && assignedRole !== 'admin') {
        throw new Error('Invalid admin setup key.');
      }
      return {
        token: 'local-demo-token',
        user: {
          id: 'local-user',
          name,
          email: email.toLowerCase(),
          role: assignedRole,
          favorites: []
        }
      };
    }
    throw err;
  }
}

export async function toggleFavoriteRequest({ token, locationId, currentFavorites = [] }) {
  try {
    return await apiRequest('/api/v1/auth/favorites', {
      method: 'PUT',
      token,
      body: { locationId }
    });
  } catch (err) {
    if (err.message === 'NO_API') {
      const exists = currentFavorites.includes(locationId);
      return {
        favorites: exists
          ? currentFavorites.filter((id) => id !== locationId)
          : [...currentFavorites, locationId]
      };
    }
    throw err;
  }
}

export async function adminCreateLocationRequest({ token, location }) {
  try {
    return await apiRequest('/api/v1/admin/locations', {
      method: 'POST',
      token,
      body: location
    });
  } catch (err) {
    if (err.message === 'NO_API') {
      return { location: { ...location, visitCount: 0, isActive: true } };
    }
    throw err;
  }
}

export async function adminUpdateLocationRequest({ token, id, updates }) {
  try {
    return await apiRequest(`/api/v1/admin/locations/${encodeURIComponent(id)}`, {
      method: 'PUT',
      token,
      body: updates
    });
  } catch (err) {
    if (err.message === 'NO_API') {
      return { location: { id, ...updates } };
    }
    throw err;
  }
}

export async function adminDeleteLocationRequest({ token, id }) {
  try {
    return await apiRequest(`/api/v1/admin/locations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token
    });
  } catch (err) {
    if (err.message === 'NO_API') {
      return { deleted: true, id };
    }
    throw err;
  }
}

export async function adminUpsertEdgeRequest({ token, edge }) {
  try {
    return await apiRequest('/api/v1/admin/graph/edges', {
      method: 'POST',
      token,
      body: edge
    });
  } catch (err) {
    if (err.message === 'NO_API') {
      return { edge };
    }
    throw err;
  }
}

export async function fetchProfileRequest(token) {
  if (!token) return null;
  return apiRequest('/api/v1/auth/me', { token });
}

export async function fetchAdminGraphRequest(token) {
  if (!token) return null;
  return apiRequest('/api/v1/admin/graph', { token });
}
