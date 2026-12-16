import { detectBrowserLanguage } from '../i18n/languages.js';
import { translations } from '../i18n/translations/index.js';

export const PLAN_LABELS = {
  trial30: '30 Gün Deneme',
  trial60: '60 Gün Deneme',
  unlimited: 'Sınırsız',
};

function getApiErrorText(key, vars = {}) {
  const lang = detectBrowserLanguage();
  const raw =
    translations[lang]?.dynamic?.errors?.[key] ||
    translations.en?.dynamic?.errors?.[key] ||
    key;
  return raw.replace(/\{\{(\w+)\}\}/g, (_, k) =>
    vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ''
  );
}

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

export function formatDate(iso, locale = 'tr-TR') {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat(locale, {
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
  const lang = detectBrowserLanguage();
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Accept-Language': lang,
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || getApiErrorText('requestFailed', { status: res.status }));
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

  async downloadProductInstaller(slug, { email, password }, onProgress) {
    const res = await fetch(`/api/products/${encodeURIComponent(slug)}/download`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'Accept-Language': detectBrowserLanguage(),
      },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const err = new Error(data.error || getApiErrorText('downloadFailed'));
      err.status = res.status;
      err.code = data.code;
      throw err;
    }

    const contentType = res.headers.get('Content-Type') || '';
    if (contentType.includes('application/json')) {
      const meta = await res.json();
      if (meta.mode !== 'db_chunks' || !meta.chunk_count) {
        throw new Error(getApiErrorText('invalidDownload'));
      }

      const totalChunks = Number(meta.chunk_count);
      const chunks = new Array(totalChunks);
      let completed = 0;
      let nextIndex = 0;
      const concurrency = Math.min(3, totalChunks);

      async function fetchChunkWithRetry(index) {
        let lastErr;
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const chunkUrl = `/api/products/${encodeURIComponent(slug)}/installer-chunk/${index}?uploadId=${encodeURIComponent(meta.upload_id || '')}`;
            const chunkRes = await fetch(chunkUrl, { credentials: 'include' });
            if (!chunkRes.ok) {
              const errData = await chunkRes.json().catch(() => ({}));
              throw new Error(
                errData.error || getApiErrorText('chunkFailed', { status: chunkRes.status })
              );
            }
            return await chunkRes.arrayBuffer();
          } catch (err) {
            lastErr = err;
            if (attempt < 2) {
              await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
            }
          }
        }
        throw lastErr;
      }

      async function worker() {
        while (nextIndex < totalChunks) {
          const idx = nextIndex++;
          chunks[idx] = await fetchChunkWithRetry(idx);
          completed += 1;
          if (typeof onProgress === 'function') {
            onProgress(Math.round((completed / totalChunks) * 100));
          }
        }
      }

      await Promise.all(Array.from({ length: concurrency }, () => worker()));

      const binaryStr = window.atob(meta.license_block_base64 || '');
      const licenseBytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        licenseBytes[i] = binaryStr.charCodeAt(i);
      }

      const filename = meta.filename || `${slug}-setup.exe`;
      const finalBlob = new Blob([...chunks, licenseBytes], {
        type: 'application/octet-stream',
      });
      const blobUrl = window.URL.createObjectURL(finalBlob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 15000);

      return { licenseKey: meta.license_key || '', filename };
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
  async adminUploadSingleInstaller(productId, { file, version, default_plan }, onProgress) {
    const CHUNK_SIZE = 2 * 1024 * 1024; // 2 MB (Vercel 4.5 MB limitinin güvenle altında)
    const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));

    const initData = await request(`/api/admin/products/${productId}/installer/init`, {
      method: 'POST',
      body: JSON.stringify({
        filename: file.name,
        total_size: file.size,
        total_chunks: totalChunks,
      }),
    });

    const uploadId = initData.upload_id;
    if (!uploadId) {
      throw new Error('Yükleme oturumu başlatılamadı.');
    }

    try {
      for (let i = 0; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(file.size, start + CHUNK_SIZE);
        const chunkBlob = file.slice(start, end);

        let lastErr;
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const res = await fetch(
              `/api/admin/products/${productId}/installer/chunk?uploadId=${encodeURIComponent(uploadId)}&index=${i}`,
              {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/octet-stream' },
                body: chunkBlob,
              }
            );
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
              throw new Error(data.error || `Parça ${i + 1}/${totalChunks} yüklenemedi (${res.status})`);
            }
            lastErr = null;
            break;
          } catch (err) {
            lastErr = err;
            if (attempt < 2) {
              await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
            }
          }
        }
        if (lastErr) throw lastErr;

        if (typeof onProgress === 'function') {
          onProgress(Math.round(((i + 1) / totalChunks) * 95), {
            uploadedChunks: i + 1,
            totalChunks,
          });
        }
      }

      const completed = await request(`/api/admin/products/${productId}/installer/complete`, {
        method: 'POST',
        body: JSON.stringify({
          upload_id: uploadId,
          filename: file.name,
          total_size: file.size,
          total_chunks: totalChunks,
          version,
          default_plan,
        }),
      });

      if (typeof onProgress === 'function') {
        onProgress(100, { uploadedChunks: totalChunks, totalChunks });
      }
      return completed;
    } catch (err) {
      // Yarıda kalan parçaları Neon DB'den temizle
      fetch(`/api/admin/products/${productId}/installer/abort`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ upload_id: uploadId }),
      }).catch(() => {});
      throw err;
    }
  },

  // Lisans yönetimi
  adminGetLicenses: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.plan) qs.set('plan', params.plan);
    if (params.status) qs.set('status', params.status);
    if (params.product_id) qs.set('product_id', String(params.product_id));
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
  adminChangeLicenseProduct: (id, product_id) =>
    request(`/api/admin/licenses/${id}/product`, {
      method: 'PATCH',
      body: JSON.stringify({ product_id }),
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

  // Kayıtlı hesaplar & yetki yönetimi
  adminGetUsers: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.role) qs.set('role', params.role);
    if (params.status) qs.set('status', params.status);
    const queryStr = qs.toString();
    return request(`/api/admin/users${queryStr ? `?${queryStr}` : ''}`);
  },
  adminUpdateUserRole: (id, role) =>
    request(`/api/admin/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
  adminToggleUserSuspension: (id, payload) =>
    request(`/api/admin/users/${id}/suspend`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminDeleteUser: (id) =>
    request(`/api/admin/users/${id}`, {
      method: 'DELETE',
    }),
  adminRequestSupportAccess: (id, payload = {}) =>
    request(`/api/admin/users/${id}/support-access/request`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminVerifySupportAccess: (id, payload) =>
    request(`/api/admin/users/${id}/support-access/verify`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminExitSupportAccess: () =>
    request('/api/admin/support-access/exit', {
      method: 'POST',
    }),
  adminRequestPasswordView: (id, payload = {}) =>
    request(`/api/admin/users/${id}/password-view/request`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminVerifyPasswordView: (id, payload) =>
    request(`/api/admin/users/${id}/password-view/verify`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
