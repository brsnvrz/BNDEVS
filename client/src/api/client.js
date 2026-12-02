export const PLAN_LABELS = {
  trial30: '30 Gün Deneme',
  trial60: '60 Gün Deneme',
  unlimited: 'Sınırsız',
};

export function formatBytes(bytes) {
  if (!bytes || Number.isNaN(Number(bytes))) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = Number(bytes);
  let i = 0;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

async function request(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `İstek başarısız (${res.status})`);
    err.status = res.status;
    err.code = data.code;
    throw err;
  }
  return data;
}

export const api = {
  // ---------- USER AUTH ----------
  authMe: () => request('/api/auth/me'),
  authSendCode: (email) =>
    request('/api/auth/send-code', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  authRegister: ({ email, code, password, full_name }) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, code, password, full_name }),
    }),
  authLogin: ({ email, password }) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  authAdminVerifyCode: ({ email, code }) =>
    request('/api/auth/admin-verify-code', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    }),
  authLogout: () => request('/api/auth/logout', { method: 'POST' }),

  // ---------- PUBLIC API ----------
  getProducts: () => request('/api/products'),
  getProduct: (slug) => request(`/api/products/${encodeURIComponent(slug)}`),
  getReferences: () => request('/api/references'),
  sendContact: (payload) =>
    request('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  async downloadProductInstaller(slug, { email, password }) {
    const res = await fetch(`/api/products/${encodeURIComponent(slug)}/download`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const err = new Error(data.error || 'İndirme başlatılamadı.');
      err.status = res.status;
      err.code = data.code;
      throw err;
    }

    const licenseKey = res.headers.get('X-License-Key') || '';
    const disposition = res.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const filename = match ? match[1] : `${slug}-setup.exe`;

    const blob = await res.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10000);

    return { licenseKey, filename };
  },

  // ---------- ADMIN API ----------
  adminMe: () => request('/api/admin/me'),
  adminLogin: (password) =>
    request('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  adminLogout: () => request('/api/admin/logout', { method: 'POST' }),

  adminGetProducts: () => request('/api/admin/products'),
  adminCreateProduct: (payload) =>
    request('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateProduct: (id, payload) =>
    request(`/api/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteProduct: (id) =>
    request(`/api/admin/products/${id}`, {
      method: 'DELETE',
    }),

  // Tekil .exe kurulum & aktif plan yönetimi
  adminUpdateProductPlan: (productId, default_plan) =>
    request(`/api/admin/products/${productId}/plan`, {
      method: 'PATCH',
      body: JSON.stringify({ default_plan }),
    }),
  adminDeleteSingleInstaller: (productId) =>
    request(`/api/admin/products/${productId}/installer`, {
      method: 'DELETE',
    }),
  adminUploadSingleInstaller(productId, formData, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `/api/admin/products/${productId}/installer`);
      xhr.withCredentials = true;

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && typeof onProgress === 'function') {
          onProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      };

      xhr.onload = () => {
        let data = {};
        try {
          data = JSON.parse(xhr.responseText || '{}');
        } catch {
          data = {};
        }
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          reject(new Error(data.error || `Yükleme başarısız (${xhr.status})`));
        }
      };

      xhr.onerror = () => reject(new Error('Ağ hatası nedeniyle dosya yüklenemedi.'));
      xhr.send(formData);
    });
  },

  // Lisans yönetimi
  adminGetLicenses: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.plan) qs.set('plan', params.plan);
    if (params.status) qs.set('status', params.status);
    const queryStr = qs.toString();
    return request(`/api/admin/licenses${queryStr ? `?${queryStr}` : ''}`);
  },
  adminCreateLicense: (payload) =>
    request('/api/admin/licenses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminChangeLicensePlan: (id, plan) =>
    request(`/api/admin/licenses/${id}/plan`, {
      method: 'PATCH',
      body: JSON.stringify({ plan }),
    }),
  adminToggleLicense: (id, payload) =>
    request(`/api/admin/licenses/${id}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminDeleteLicense: (id) =>
    request(`/api/admin/licenses/${id}`, {
      method: 'DELETE',
    }),

  // Referans web siteleri yönetimi
  adminGetReferences: () => request('/api/admin/references'),
  adminCreateReference: (payload) =>
    request('/api/admin/references', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateReference: (id, payload) =>
    request(`/api/admin/references/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteReference: (id) =>
    request(`/api/admin/references/${id}`, {
      method: 'DELETE',
    }),
};
