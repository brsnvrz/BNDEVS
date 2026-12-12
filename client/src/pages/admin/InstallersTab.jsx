import React, { useEffect, useState } from 'react';
import {
  Upload,
  FileCheck2,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Infinity as InfinityIcon,
  Sliders,
} from 'lucide-react';
import { api, formatBytes, formatDate } from '../../api/client.js';

const PLAN_OPTIONS = [
  {
    value: 'trial30',
    label: '30 Gün Deneme',
    keyPrefix: 'BN-30D-XXXX-XXXX-XXXX',
    desc: 'Yeni indirmelerde 30 günlük deneme lisansı ve BN-30D anahtarı üretilir.',
    icon: Clock,
  },
  {
    value: 'trial60',
    label: '60 Gün Deneme',
    keyPrefix: 'BN-60D-XXXX-XXXX-XXXX',
    desc: 'Yeni indirmelerde 60 günlük deneme lisansı ve BN-60D anahtarı üretilir.',
    icon: Clock,
  },
  {
    value: 'unlimited',
    label: 'Sınırsız Lisans',
    keyPrefix: 'BN-UNL-XXXX-XXXX-XXXX',
    desc: 'Yeni indirmelerde süre sınırı olmayan lisans ve BN-UNL anahtarı üretilir.',
    icon: InfinityIcon,
  },
];

export default function InstallersTab() {
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [version, setVersion] = useState('1.0.0');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [chunkInfo, setChunkInfo] = useState(null);
  const [savingPlan, setSavingPlan] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function loadProducts() {
    setLoading(true);
    setError('');
    try {
      const data = await api.adminGetProducts();
      const list = data.products || [];
      setProducts(list);
      if (list.length > 0) {
        const currentId = selectedProductId || String(
          (list.find((p) => p.slug === 'santiye-uygulamasi') || list[0]).id
        );
        setSelectedProductId(currentId);
        const found = list.find((p) => String(p.id) === String(currentId));
        if (found) setVersion(found.version || '1.0.0');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const product = products.find((p) => String(p.id) === String(selectedProductId));

  function handleSelectProduct(id) {
    setSelectedProductId(id);
    setFeedback(null);
    const found = products.find((p) => String(p.id) === String(id));
    if (found) setVersion(found.version || '1.0.0');
  }

  async function handlePlanChange(newPlan) {
    if (!product || product.default_plan === newPlan) return;
    setSavingPlan(true);
    setFeedback(null);
    try {
      await api.adminUpdateProductPlan(product.id, newPlan);
      setFeedback({
        ok: true,
        msg: `Aktif indirme planı "${PLAN_OPTIONS.find((x) => x.value === newPlan)?.label}" olarak güncellendi.`,
      });
      await loadProducts();
    } catch (err) {
      setFeedback({ ok: false, msg: err.message });
    } finally {
      setSavingPlan(false);
    }
  }

  async function handleFileSelect(file) {
    if (!file || !product) return;
    setUploading(true);
    setProgress(0);
    setChunkInfo(null);
    setFeedback(null);

    try {
      await api.adminUploadSingleInstaller(
        product.id,
        {
          file,
          version: version.trim(),
          default_plan: product.default_plan,
        },
        (pct, meta) => {
          setProgress(pct);
          if (meta) setChunkInfo(meta);
        }
      );
      setFeedback({ ok: true, msg: `${file.name} başarıyla Neon DB'ye yüklendi.` });
      await loadProducts();
    } catch (err) {
      setFeedback({ ok: false, msg: err.message });
    } finally {
      setUploading(false);
      setProgress(0);
      setChunkInfo(null);
    }
  }

  async function handleDeleteFile() {
    if (!product) return;
    if (!window.confirm(`${product.name} kurulum (.exe) dosyasını silmek istiyor musunuz?`)) {
      return;
    }
    try {
      await api.adminDeleteSingleInstaller(product.id);
      setFeedback({ ok: true, msg: 'Kurulum dosyası kaldırıldı.' });
      await loadProducts();
    } catch (err) {
      setFeedback({ ok: false, msg: err.message });
    }
  }

  if (loading && products.length === 0) {
    return <div className="py-12 text-center text-sm text-slate-400">Yükleniyor...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-white">Setup (.exe) & Aktif İndirme Planı</h2>
          <p className="mt-1 text-xs text-slate-400">
            Her ürün için tek bir kurulum (.exe) dosyası yükleyin ve yeni indirmelerde hangi
            lisans planının (anahtar formatının) üretileceğini buradan seçin.
          </p>
        </div>

        <div className="min-w-[240px]">
          <label className="mb-1 block text-[11px] font-medium text-slate-400">Ürün Seçin</label>
          <select
            value={selectedProductId}
            onChange={(e) => handleSelectProduct(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-medium text-white focus:border-[#7e54f1] focus:outline-none"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (/{p.slug})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs ${
            feedback.ok
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {product && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Sol: Tekil .exe Yükleme Kartı */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div>
              <h3 className="text-base font-bold text-white">Kurulum Dosyası (.exe)</h3>
              <p className="mt-1 text-xs text-slate-400">
                Kullanıcı "İndir" butonuna bastığında bu dosya stream edilir ve sonuna 512 byte
                lisans bloğu otomatik eklenir.
              </p>

              <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-xs">
                {product.installer_exists ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
                        <FileCheck2 className="h-4 w-4" /> Dosya Yayında
                      </span>
                      <button
                        type="button"
                        onClick={handleDeleteFile}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Kaldır
                      </button>
                    </div>
                    <p className="truncate font-mono text-xs text-slate-200">
                      {product.installer_filename}
                    </p>
                    <p className="font-mono text-[11px] text-slate-400">
                      Boyut: {formatBytes(product.installer_size)} • Sürüm: v{product.version}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Son Güncelleme: {formatDate(product.installer_updated_at)}
                    </p>
                  </div>
                ) : (
                  <p className="text-slate-500">
                    Bu ürün için henüz .exe kurulum dosyası yüklenmedi.
                  </p>
                )}
              </div>

              <div className="mt-4">
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Sürüm Numarası
                </label>
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="1.0.0"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 font-mono text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {uploading && (
                <div>
                  <div className="mb-1 flex justify-between text-xs text-[#60a5fa]">
                    <span>
                      Neon DB'ye yükleniyor
                      {chunkInfo ? ` (parça ${chunkInfo.uploadedChunks}/${chunkInfo.totalChunks})` : '...'}
                    </span>
                    <span className="font-mono">%{progress}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full bg-[#7e54f1] transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <label
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-3.5 text-xs font-semibold transition ${
                  uploading
                    ? 'pointer-events-none border-slate-700 bg-slate-900 text-slate-500'
                    : 'border-[#7e54f1]/45 bg-[#2e60e0]/15 text-[#60a5fa] hover:bg-[#734ae5]/20'
                }`}
              >
                <Upload className="h-4 w-4" />
                {product.installer_exists
                  ? 'Yeni .exe Yükle (Mevcut Dosyayı Güncelle)'
                  : '.exe Dosyası Seç ve Yükle'}
                <input
                  type="file"
                  accept=".exe"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) handleFileSelect(file);
                  }}
                />
              </label>
            </div>
          </div>

          {/* Sağ: Aktif İndirme Planı Seçici */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#7e54f1]" />
              <h3 className="text-base font-bold text-white">Aktif İndirme Lisans Planı</h3>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Kullanıcı siteden "İndir" dediğinde üretilecek lisans türünü seçin. Ayrıca mevcut
              kullanıcıların planını <strong>Lisans Yönetimi</strong> sekmesinden tek tek
              değiştirebilirsiniz.
            </p>

            <div className="mt-5 space-y-3">
              {PLAN_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const selected = (product.default_plan || 'trial30') === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={savingPlan}
                    onClick={() => handlePlanChange(opt.value)}
                    className={`w-full rounded-xl border p-4 text-left transition ${
                      selected
                        ? 'border-[#7e54f1] bg-[#2e60e0]/15 ring-1 ring-[#7e54f1]/45'
                        : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
                        <Icon className={`h-4 w-4 ${selected ? 'text-[#7e54f1]' : 'text-slate-400'}`} />
                        {opt.label}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          selected
                            ? 'theme-btn-primary text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {selected ? 'Seçili Plan' : 'Seç'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">{opt.desc}</p>
                    <p className="mt-2 font-mono text-[11px] text-[#60a5fa]/80">
                      Anahtar: {opt.keyPrefix}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
