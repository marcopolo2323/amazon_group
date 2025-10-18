const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function buildHeaders(token, extraHeaders = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...extraHeaders,
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function api(path, { method = 'GET', body, token, headers } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: buildHeaders(token, headers),
    body: body ? JSON.stringify(body) : undefined,
  });
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : await res.text();
  if (!res.ok) {
    const message = isJson && data?.message ? data.message : res.statusText;
    throw new Error(message || 'Error en la solicitud');
  }
  return data;
}

export const Api = {
  // Auth
  login: (email, password) => api('/users/login', { method: 'POST', body: { email, password } }),
  register: (payload) => api('/users/register', { method: 'POST', body: payload }),
  getMe: (token) => api('/users/me', { token }),
  updateMe: (token, payload) => api('/users/me', { method: 'PATCH', token, body: payload }),
  googleLogin: (idToken) => api('/users/oauth/google', { method: 'POST', body: { idToken } }),
  requestPasswordReset: (email) => api('/users/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (email, code, password) => api('/users/reset-password', { method: 'POST', body: { email, code, password } }),

  // Categories
  listCategories: (token) => api('/categories', { token }),

  // Services
  listServices: (token) => api('/services', { token }),
  createService: (token, payload) => api('/services', { method: 'POST', token, body: payload }),

  // Uploads
  uploadImage: async (token, file) => {
    const fd = new FormData();
    fd.append('image', file);
    const res = await fetch(`${API_URL}/uploads`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.message || 'Error al subir imagen');
    return data; // { url }
  },

  // Orders
  listOrders: (token) => api('/orders', { token }),
  createOrder: (token, payload) => api('/orders', { method: 'POST', token, body: payload }),
  getOrder: (token, id) => api(`/orders/${id}`, { token }),
  getOrderInvoice: (token, id) => api(`/orders/${id}/invoice`, { token }),

  // Payments - Mercado Pago
  createMercadoPagoPreference: (token, payload) => {
    const sid = payload?.serviceId
    const qs = sid ? `?serviceId=${encodeURIComponent(sid)}` : ''
    return api(`/payments/mercadopago/preference${qs}`, { method: 'POST', token, body: payload })
  },

  // Affiliates
  listAffiliates: (token) => api('/affiliates', { token }),
  createAffiliate: (token, payload) => api('/affiliates', { method: 'POST', token, body: payload }),
};

export default Api;