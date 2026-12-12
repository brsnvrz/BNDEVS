import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Plus,
  Power,
  PowerOff,
  Trash2,
  RefreshCw,
  Copy,
  Check,
  ShieldCheck,
  ShieldOff,
  Clock,
  KeyRound,
  AlertCircle,
  X,
} from 'lucide-react';
import { api, formatDate, PLAN_LABELS } from '../../api/client.js';

function getLicenseStatus(lic) {
  if (!lic.is_active) {
    return { key: 'revoked', label: 'Kapatıldı', cls: 'bg-rose-500/15 text-rose-300 ring-rose-500/30' };
  }
  if (lic.expires_at && new Date(lic.expires_at) <= new Date()) {
    return { key: 'expired', label: 'Süresi Doldu', cls: 'bg-amber-500/15 text-amber-300 ring-amber-500/30' };
  }
  return { key: 'active', label: 'Aktif', cls: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30' };
}

export default function LicensesTab() {
  const [stats, setStats] = useState({ total: 0, active: 0, revoked: 0, expired: 0 });
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [copiedId, setCopiedId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // Kill Switch Modal state
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [revokeReason, setRevokeReason] = useState('');

  // Manual License Modal state
  const [showCreate, setShowCreate] = useState(false);
  const [newLic, setNewLic] = useState({ email: '', password: '', plan: 'trial30' });
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState('');

  const loadLicenses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.adminGetLicenses({
        search,
        plan: planFilter,
        status: statusFilter,
      });
      setStats(data.stats || { total: 0, active: 0, revoked: 0, expired: 0 });
      setLicenses(data.licenses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, planFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadLicenses();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadLicenses]);

  async function handleConfirmRevoke(e) {
    e.preventDefault();
    if (!revokeTarget) return;
    setBusyId(revokeTarget.id);
    try {
      await api.adminToggleLicense(revokeTarget.id, {
        is_active: false,
        revoked_reason: revokeReason.trim(),
      });
      setRevokeTarget(null);
      setRevokeReason('');
      await loadLicenses();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleReactivate(lic) {
    setBusyId(lic.id);
    try {
      await api.adminToggleLicense(lic.id, { is_active: true });
      await loadLicenses();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handlePlanChange(lic, newPlan) {
    if (lic.plan === newPlan) return;
    setBusyId(lic.id);
    try {
      await api.adminChangeLicensePlan(lic.id, newPlan);
      await loadLicenses();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(lic) {
    if (!window.confirm(`${lic.license_key} (${lic.email}) lisansını kalıcı olarak silmek istiyor musunuz?`)) {
      return;
    }
    setBusyId(lic.id);
    try {
      await api.adminDeleteLicense(lic.id);
      await loadLicenses();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateLicense(e) {
    e.preventDefault();
    setCreateErr('');
    setCreating(true);
    try {
      await api.adminCreateLicense(newLic);
      setShowCreate(false);
      setNewLic({ email: '', password: '', plan: 'trial30' });
      await loadLicenses();
    } catch (err) {
      setCreateErr(err.message);
    } finally {
      setCreating(false);
    }
  }

  function handleCopy(lic) {
    navigator.clipboard.writeText(lic.license_key);
    setCopiedId(lic.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  const statCards = [
    { label: 'Toplam Lisans', value: stats.total, icon: KeyRound, tone: 'text-[#7e54f1] bg-[#2e60e0]/15' },
    { label: 'Aktif', value: stats.active, icon: ShieldCheck, tone: 'text-emerald-400 bg-emerald-500/10' },
    { label: 'Kapatılan (Kill Switch)', value: stats.revoked, icon: ShieldOff, tone: 'text-rose-400 bg-rose-500/10' },
    { label: 'Süresi Dolan', value: stats.expired, icon: Clock, tone: 'text-amber-400 bg-amber-500/10' },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{c.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.tone}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-mono text-2xl font-bold text-white">{c.value}</p>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="E-posta, lisans anahtarı veya makine ID ara..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-[#7e54f1] focus:outline-none"
            />
          </div>

          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-[#7e54f1] focus:outline-none"
          >
            <option value="">Tüm Paketler</option>
            <option value="trial30">30 Gün Deneme</option>
            <option value="trial60">60 Gün Deneme</option>
            <option value="unlimited">Sınırsız</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-[#7e54f1] focus:outline-none"
          >
            <option value="">Tüm Durumlar</option>
            <option value="active">Aktif</option>
            <option value="revoked">Kapatılan</option>
            <option value="expired">Süresi Dolan</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadLicenses}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Yenile
          </button>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2e60e0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#734ae5]"
          >
            <Plus className="h-4 w-4" />
            Manuel Lisans Ekle
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/70 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Lisans Anahtarı</th>
                <th className="px-4 py-3.5">Kullanıcı (E-posta)</th>
                <th className="px-4 py-3.5">Paket</th>
                <th className="px-4 py-3.5">Durum</th>
                <th className="px-4 py-3.5">Tarihler</th>
                <th className="px-4 py-3.5">Makine / Not</th>
                <th className="px-4 py-3.5 text-right">Kill Switch & İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading && licenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    Lisanslar yükleniyor...
                  </td>
                </tr>
              ) : licenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    Kriterlere uygun lisans kaydı bulunamadı.
                  </td>
                </tr>
              ) : (
                licenses.map((lic) => {
                  const status = getLicenseStatus(lic);
                  const isBusy = busyId === lic.id;
                  return (
                    <tr key={lic.id} className="transition hover:bg-slate-800/30">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <code className="font-mono text-xs font-semibold text-[#60a5fa]">
                            {lic.license_key}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopy(lic)}
                            className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
                            title="Kopyala"
                          >
                            {copiedId === lic.id ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-200">{lic.email}</td>
                      <td className="px-4 py-3.5">
                        <select
                          value={lic.plan}
                          disabled={isBusy}
                          onChange={(e) => handlePlanChange(lic, e.target.value)}
                          title="Planı değiştirdiğinizde lisans anahtarı ve süresi otomatik güncellenir"
                          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-[#60a5fa] focus:border-[#7e54f1] focus:outline-none disabled:opacity-50"
                        >
                          <option value="trial30">30 Gün Deneme (BN-30D)</option>
                          <option value="trial60">60 Gün Deneme (BN-60D)</option>
                          <option value="unlimited">Sınırsız (BN-UNL)</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${status.cls}`}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-[11px] text-slate-400">
                        <div>Oluşturma: {formatDate(lic.created_at)}</div>
                        {lic.expires_at && <div>Bitiş: {formatDate(lic.expires_at)}</div>}
                        {lic.last_check_at && (
                          <div className="text-slate-500">Son Kontrol: {formatDate(lic.last_check_at)}</div>
                        )}
                      </td>
                      <td className="max-w-[200px] px-4 py-3.5 text-[11px] text-slate-400">
                        {lic.machine_id && (
                          <div className="truncate font-mono text-slate-300" title={lic.machine_id}>
                            ID: {lic.machine_id}
                          </div>
                        )}
                        {lic.revoked_reason && (
                          <div className="mt-0.5 truncate text-rose-300" title={lic.revoked_reason}>
                            Sebep: {lic.revoked_reason}
                          </div>
                        )}
                        {!lic.machine_id && !lic.revoked_reason && '—'}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {lic.is_active ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                setRevokeTarget(lic);
                                setRevokeReason('');
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 transition hover:bg-rose-500 hover:text-white disabled:opacity-50"
                              title="Uygulamayı anında kapat"
                            >
                              <PowerOff className="h-3.5 w-3.5" />
                              Kapat
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleReactivate(lic)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500 hover:text-slate-950 disabled:opacity-50"
                              title="Lisansı tekrar aktif et"
                            >
                              <Power className="h-3.5 w-3.5" />
                              Aç
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(lic)}
                            className="rounded-lg border border-slate-800 p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400"
                            title="Lisansı Sil"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Kill Switch Modal */}
      {revokeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleConfirmRevoke}
            className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Lisansı Kapat (Kill Switch)</h3>
              <button
                type="button"
                onClick={() => setRevokeTarget(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-300">
              <code className="font-mono text-[#60a5fa]">{revokeTarget.license_key}</code> (
              {revokeTarget.email}) lisansı için veritabanında{' '}
              <code className="text-rose-300">is_active = FALSE</code> ayarlanacak ve masaüstü
              uygulama anında kullanıma kapatılacaktır.
            </p>
            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Kapatma Sebebi (isteğe bağlı)
              </label>
              <input
                type="text"
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                placeholder="Örn: Ödeme iptali veya yetkisiz kullanım"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRevokeTarget(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={busyId === revokeTarget.id}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
              >
                <PowerOff className="h-3.5 w-3.5" />
                Lisansı Anında Kapat
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Manual License Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreateLicense}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Manuel Lisans Oluştur</h3>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {createErr && (
              <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                {createErr}
              </div>
            )}

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">E-posta</label>
                <input
                  type="email"
                  required
                  value={newLic.email}
                  onChange={(e) => setNewLic((s) => ({ ...s, email: e.target.value }))}
                  placeholder="kullanici@firma.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Uygulama Şifresi (SHA-256 hashlenir)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newLic.password}
                  onChange={(e) => setNewLic((s) => ({ ...s, password: e.target.value }))}
                  placeholder="En az 6 karakter"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Paket</label>
                <select
                  value={newLic.plan}
                  onChange={(e) => setNewLic((s) => ({ ...s, plan: e.target.value }))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-[#7e54f1] focus:outline-none"
                >
                  <option value="trial30">30 Gün Deneme (trial30)</option>
                  <option value="trial60">60 Gün Deneme (trial60)</option>
                  <option value="unlimited">Sınırsız (unlimited)</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={creating}
                className="rounded-xl bg-[#2e60e0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#734ae5] disabled:opacity-60"
              >
                {creating ? 'Oluşturuluyor...' : 'Lisansı Oluştur'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
