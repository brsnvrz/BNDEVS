import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, ExternalLink, X, AlertCircle } from 'lucide-react';
import { api } from '../../api/client.js';

const EMPTY_FORM = {
  name: '',
  slug: '',
  tagline: '',
  description: '',
  featuresText: '',
  version: '1.0.0',
  category: 'Masaüstü Yazılım',
  platform: 'Windows 10 / 11 (64-bit)',
  badge: '',
  is_featured: false,
  is_active: true,
  has_licensing: true,
  sort_order: 10,
};

export default function ProductsTab() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(null); // null | 'new' | product object
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  async function loadProducts() {
    setLoading(true);
    setError('');
    try {
      const data = await api.adminGetProducts();
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function openNew() {
    setForm(EMPTY_FORM);
    setFormError('');
    setEditing('new');
  }

  function openEdit(p) {
    setForm({
      name: p.name || '',
      slug: p.slug || '',
      tagline: p.tagline || '',
      description: p.description || '',
      featuresText: Array.isArray(p.features) ? p.features.join('\n') : '',
      version: p.version || '1.0.0',
      category: p.category || '',
      platform: p.platform || '',
      badge: p.badge || '',
      is_featured: Boolean(p.is_featured),
      is_active: Boolean(p.is_active),
      has_licensing: p.has_licensing !== false,
      sort_order: p.sort_order ?? 0,
    });
    setFormError('');
    setEditing(p);
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const payload = {
      name: form.name,
      slug: form.slug,
      tagline: form.tagline,
      description: form.description,
      features: form.featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      version: form.version,
      category: form.category,
      platform: form.platform,
      badge: form.badge,
      is_featured: form.is_featured,
      is_active: form.is_active,
      has_licensing: form.has_licensing,
      sort_order: Number(form.sort_order) || 0,
    };

    try {
      if (editing === 'new') {
        await api.adminCreateProduct(payload);
      } else {
        await api.adminUpdateProduct(editing.id, payload);
      }
      setEditing(null);
      await loadProducts();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(p) {
    if (!window.confirm(`"${p.name}" ürününü ve ilişkili paket kayıtlarını silmek istiyor musunuz?`)) {
      return;
    }
    try {
      await api.adminDeleteProduct(p.id);
      await loadProducts();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-white">BNDEVS Ürün Kataloğu</h2>
          <p className="mt-1 text-xs text-slate-400">
            Yeni yazılımlar ekleyebilir, mevcut ürünlerin açıklamalarını ve özelliklerini
            güncelleyebilirsiniz.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2e60e0] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#734ae5]"
        >
          <Plus className="h-4 w-4" /> Yeni Ürün Ekle
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-400">Ürünler yükleniyor...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {products.map((p) => {
            return (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-white">{p.name}</h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            p.is_active
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {p.is_active ? 'Yayında' : 'Taslak'}
                        </span>
                        {p.is_featured && (
                          <span className="rounded-full bg-[#734ae5]/15 px-2 py-0.5 text-[10px] font-semibold text-[#60a5fa]">
                            Öne Çıkan
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        /urunler/{p.slug} • v{p.version}
                      </p>
                    </div>

                    <Link
                      to={`/urunler/${p.slug}`}
                      target="_blank"
                      className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:border-[#7e54f1]/45 hover:text-[#60a5fa]"
                      title="Ürün sayfasını aç"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </div>

                  <p className="mt-3 text-xs text-slate-300">{p.tagline}</p>

                  <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-slate-400">
                    <span>Kategori: {p.category}</span>
                    <span>•</span>
                    <span>Kurulum (.exe): {p.installer_exists ? 'Yüklü' : 'Yüklenmedi'}</span>
                    <span>•</span>
                    <span>Aktif Plan: {p.default_plan || 'trial30'}</span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-end gap-2 border-t border-slate-800 pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Düzenle
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Sil
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="my-8 w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-base font-bold text-white">
                {editing === 'new' ? 'Yeni Ürün Ekle' : `Ürünü Düzenle: ${editing.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                {formError}
              </div>
            )}

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Ürün Adı *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Örn: Şantiye Uygulaması"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  URL Kısa Adı (slug)
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="santiye-uygulamasi (boş bırakılırsa otomatik)"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-300">Kısa Özet</label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
                  placeholder="Tek cümlelik ürün açıklaması"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-300">Detaylı Açıklama</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Özellikler (Her satıra bir özellik yazın)
                </label>
                <textarea
                  rows={4}
                  value={form.featuresText}
                  onChange={(e) => setForm((f) => ({ ...f, featuresText: e.target.value }))}
                  placeholder={'Günlük saha raporları\nHakediş ve maliyet takibi\nOtomatik lisanslama'}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Kategori</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Platform</label>
                <input
                  type="text"
                  value={form.platform}
                  onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Sürüm</label>
                <input
                  type="text"
                  value={form.version}
                  onChange={(e) => setForm((f) => ({ ...f, version: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Rozet (opsiyonel)</label>
                <input
                  type="text"
                  value={form.badge}
                  onChange={(e) => setForm((f) => ({ ...f, badge: e.target.value }))}
                  placeholder="Örn: Yeni, Popüler, Amiral Gemisi"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                    className="rounded border-slate-700 bg-slate-950 text-cyan-500"
                  />
                  Yayında (Aktif)
                </label>

                <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
                    className="rounded border-slate-700 bg-slate-950 text-cyan-500"
                  />
                  Ana Sayfada Öne Çıkar
                </label>

                <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={form.has_licensing}
                    onChange={(e) => setForm((f) => ({ ...f, has_licensing: e.target.checked }))}
                    className="rounded border-slate-700 bg-slate-950 text-cyan-500"
                  />
                  Lisans & Setup Paketleri Aktif
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#2e60e0] px-5 py-2 text-xs font-semibold text-white hover:bg-[#734ae5] disabled:opacity-60"
              >
                {saving ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
