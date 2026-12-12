import React, { useEffect, useState } from 'react';
import {
  Globe,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { api } from '../../api/client.js';

export default function ReferencesTab() {
  const [references, setReferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Quick Add Bar (just paste URL + optional Name)
  const [quickUrl, setQuickUrl] = useState('');
  const [quickName, setQuickName] = useState('');
  const [adding, setAdding] = useState(false);

  // Edit Modal
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    url: '',
    badge: '',
    description: '',
    highlightsText: '',
    is_active: true,
    sort_order: 0,
  });
  const [saving, setSaving] = useState(false);

  async function loadReferences() {
    setLoading(true);
    setError('');
    try {
      const data = await api.adminGetReferences();
      setReferences(data.references || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReferences();
  }, []);

  async function handleQuickAdd(e) {
    e.preventDefault();
    setError('');
    setFeedback('');
    setAdding(true);

    try {
      const res = await api.adminCreateReference({
        url: quickUrl,
        name: quickName,
      });
      setQuickUrl('');
      setQuickName('');
      setFeedback(`"${res.reference.name}" referans sitelere eklendi!`);
      await loadReferences();
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  }

  function openEdit(ref) {
    setEditing(ref);
    setEditForm({
      name: ref.name || '',
      url: ref.url || '',
      badge: ref.badge || '',
      description: ref.description || '',
      highlightsText: Array.isArray(ref.highlights) ? ref.highlights.join('\n') : '',
      is_active: Boolean(ref.is_active),
      sort_order: ref.sort_order ?? 0,
    });
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');

    try {
      await api.adminUpdateReference(editing.id, {
        name: editForm.name,
        url: editForm.url,
        badge: editForm.badge,
        description: editForm.description,
        highlights: editForm.highlightsText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        is_active: editForm.is_active,
        sort_order: Number(editForm.sort_order) || 0,
      });
      setEditing(null);
      setFeedback('Referans site güncellendi.');
      await loadReferences();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(ref) {
    if (!window.confirm(`"${ref.name}" (${ref.url}) referansını silmek istiyor musunuz?`)) {
      return;
    }
    try {
      await api.adminDeleteReference(ref.id);
      await loadReferences();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      {/* Quick Add Form */}
      <form
        onSubmit={handleQuickAdd}
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
      >
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-[#7e54f1]" />
          <h2 className="text-base font-bold text-white">Yeni Referans Site Ekle</h2>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Sadece site linkini yazıp ekleyebilirsiniz. Eklenen site otomatik olarak{' '}
          <strong className="text-slate-200">/referanslar</strong> sayfasındaki telefon ekranına
          aynı katalog koruma kurallarıyla (Giriş/Kayıt/İletişim kilitli) eklenir.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <input
              type="text"
              required
              value={quickUrl}
              onChange={(e) => setQuickUrl(e.target.value)}
              placeholder="Site Linki (ör: ornek-firma.vercel.app)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-xs text-white placeholder-slate-500 focus:border-[#7e54f1] focus:outline-none"
            />
          </div>
          <div className="md:col-span-4">
            <input
              type="text"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              placeholder="Site Adı (opsiyonel, linkten otomatik çıkar)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#7e54f1] focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={adding}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2e60e0] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#734ae5] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {adding ? 'Ekleniyor...' : 'Siteyi Ekle'}
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="py-10 text-center text-sm text-slate-400">Referans siteler yükleniyor...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {references.map((ref) => (
            <div
              key={ref.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-white">{ref.name}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          ref.is_active
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {ref.is_active ? 'Yayında' : 'Gizli'}
                      </span>
                    </div>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-[#7e54f1] hover:underline"
                    >
                      {ref.url}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">Sıra: {ref.sort_order}</span>
                </div>

                {ref.description && (
                  <p className="mt-3 line-clamp-2 text-xs text-slate-400">{ref.description}</p>
                )}
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(ref)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
                >
                  <Pencil className="h-3.5 w-3.5" /> Düzenle
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(ref)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Sil
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEdit}
            className="my-8 w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-base font-bold text-white">Referansı Düzenle: {editing.name}</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Site Adı</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Site Linki</label>
                <input
                  type="text"
                  required
                  value={editForm.url}
                  onChange={(e) => setEditForm((f) => ({ ...f, url: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Rozet</label>
                <input
                  type="text"
                  value={editForm.badge}
                  onChange={(e) => setEditForm((f) => ({ ...f, badge: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Sıra No</label>
                <input
                  type="number"
                  value={editForm.sort_order}
                  onChange={(e) => setEditForm((f) => ({ ...f, sort_order: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-300">Açıklama</label>
                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Öne Çıkan Özellikler (Her satıra bir madde)
                </label>
                <textarea
                  rows={4}
                  value={editForm.highlightsText}
                  onChange={(e) => setEditForm((f) => ({ ...f, highlightsText: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={editForm.is_active}
                    onChange={(e) => setEditForm((f) => ({ ...f, is_active: e.target.checked }))}
                    className="rounded border-slate-700 bg-slate-950 text-cyan-500"
                  />
                  Referanslar Sayfasında Göster (Aktif)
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
