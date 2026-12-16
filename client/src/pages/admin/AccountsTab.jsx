import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  Users,
  UserCheck,
  UserX,
  Shield,
  ShieldCheck,
  Ban,
  CheckCircle2,
  Trash2,
  AlertCircle,
  X,
  KeyRound,
  Crown,
  LifeBuoy,
  Mail,
  ArrowRight,
  Eye,
  Copy,
  Check,
} from 'lucide-react';
import { api, formatDate } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AccountsTab() {
  const navigate = useNavigate();
  const { setUser: setAuthUser, refreshUser } = useAuth();
  const [stats, setStats] = useState({ total: 0, active: 0, suspended: 0, admins: 0 });
  const [users, setUsers] = useState([]);
  const [rootAdmin, setRootAdmin] = useState(null);
  const [currentAdminUserId, setCurrentAdminUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [busyId, setBusyId] = useState(null);

  // Suspend Modal state
  const [suspendTarget, setSuspendTarget] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');

  // Support Access (Impersonation) Modal state
  const [supportTarget, setSupportTarget] = useState(null);
  const [supportStep, setSupportStep] = useState('request'); // 'request' | 'verify'
  const [supportReason, setSupportReason] = useState('');
  const [supportCode, setSupportCode] = useState('');
  const [supportInfo, setSupportInfo] = useState('');
  const [supportDevCode, setSupportDevCode] = useState('');
  const [supportError, setSupportError] = useState('');
  const [supportBusy, setSupportBusy] = useState(false);

  // One-Time Password View Modal state
  const [pwTarget, setPwTarget] = useState(null);
  const [pwStep, setPwStep] = useState('request'); // 'request' | 'verify' | 'revealed'
  const [pwReason, setPwReason] = useState('');
  const [pwCode, setPwCode] = useState('');
  const [pwInfo, setPwInfo] = useState('');
  const [pwDevCode, setPwDevCode] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [revealedPassword, setRevealedPassword] = useState('');
  const [pwCopied, setPwCopied] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.adminGetUsers({
        search,
        role: roleFilter,
        status: statusFilter,
      });
      setStats(data.stats || { total: 0, active: 0, suspended: 0, admins: 0 });
      setUsers(data.users || []);
      setRootAdmin(data.root_admin || null);
      setCurrentAdminUserId(data.current_admin_user_id || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  async function handleRoleChange(user, newRole) {
    if (user.role === newRole) return;
    const roleLabel = newRole === 'admin' ? 'Yönetici (Admin)' : 'Standart Üye';
    if (
      !window.confirm(
        `${user.email} hesabının yetkisini "${roleLabel}" olarak değiştirmek istiyor musunuz?`
      )
    ) {
      return;
    }
    setBusyId(user.id);
    try {
      await api.adminUpdateUserRole(user.id, newRole);
      await loadUsers();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmSuspend(e) {
    e.preventDefault();
    if (!suspendTarget) return;
    setBusyId(suspendTarget.id);
    try {
      await api.adminToggleUserSuspension(suspendTarget.id, {
        is_suspended: true,
        suspended_reason: suspendReason.trim(),
      });
      setSuspendTarget(null);
      setSuspendReason('');
      await loadUsers();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleUnsuspend(user) {
    setBusyId(user.id);
    try {
      await api.adminToggleUserSuspension(user.id, { is_suspended: false });
      await loadUsers();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(user) {
    if (
      !window.confirm(
        `${user.email} hesabını kalıcı olarak silmek istiyor musunuz? Bu işlem geri alınamaz.`
      )
    ) {
      return;
    }
    setBusyId(user.id);
    try {
      await api.adminDeleteUser(user.id);
      await loadUsers();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function openSupportModal(user) {
    setSupportTarget(user);
    setSupportStep('request');
    setSupportReason('');
    setSupportCode('');
    setSupportInfo('');
    setSupportDevCode('');
    setSupportError('');
  }

  function closeSupportModal() {
    if (supportBusy) return;
    setSupportTarget(null);
  }

  async function handleRequestSupportCode(e) {
    if (e) e.preventDefault();
    if (!supportTarget) return;
    setSupportBusy(true);
    setSupportError('');
    try {
      const data = await api.adminRequestSupportAccess(supportTarget.id, {
        reason: supportReason.trim(),
      });
      setSupportInfo(data.message || `Onay kodu ${supportTarget.email} adresine gönderildi.`);
      setSupportDevCode(data.devCode || '');
      setSupportCode('');
      setSupportStep('verify');
    } catch (err) {
      setSupportError(err.message || 'Onay kodu gönderilemedi.');
    } finally {
      setSupportBusy(false);
    }
  }

  async function handleVerifySupportCode(e) {
    e.preventDefault();
    if (!supportTarget) return;
    const cleanCode = supportCode.replace(/\D/g, '').slice(0, 6);
    if (cleanCode.length !== 6) {
      setSupportError('Lütfen 6 haneli tek seferlik onay kodunu eksiksiz girin.');
      return;
    }
    setSupportBusy(true);
    setSupportError('');
    try {
      const data = await api.adminVerifySupportAccess(supportTarget.id, { code: cleanCode });
      if (data?.user) {
        setAuthUser(data.user);
      } else {
        await refreshUser();
      }
      setSupportTarget(null);
      navigate('/');
    } catch (err) {
      setSupportError(err.message || 'Onay kodu doğrulanamadı.');
    } finally {
      setSupportBusy(false);
    }
  }

  function openPasswordModal(user) {
    setPwTarget(user);
    setPwStep('request');
    setPwReason('');
    setPwCode('');
    setPwInfo('');
    setPwDevCode('');
    setPwError('');
    setRevealedPassword('');
    setPwCopied(false);
  }

  function closePasswordModal() {
    if (pwBusy) return;
    setPwTarget(null);
    setRevealedPassword('');
    setPwCode('');
    setPwCopied(false);
  }

  async function handleRequestPasswordCode(e) {
    if (e) e.preventDefault();
    if (!pwTarget) return;
    setPwBusy(true);
    setPwError('');
    try {
      const data = await api.adminRequestPasswordView(pwTarget.id, {
        reason: pwReason.trim(),
      });
      setPwInfo(data.message || `Onay kodu ${pwTarget.email} adresine gönderildi.`);
      setPwDevCode(data.devCode || '');
      setPwCode('');
      setPwStep('verify');
    } catch (err) {
      setPwError(err.message || 'Onay kodu gönderilemedi.');
    } finally {
      setPwBusy(false);
    }
  }

  async function handleVerifyPasswordCode(e) {
    e.preventDefault();
    if (!pwTarget) return;
    const cleanCode = pwCode.replace(/\D/g, '').slice(0, 6);
    if (cleanCode.length !== 6) {
      setPwError('Lütfen 6 haneli tek seferlik onay kodunu eksiksiz girin.');
      return;
    }
    setPwBusy(true);
    setPwError('');
    try {
      const data = await api.adminVerifyPasswordView(pwTarget.id, { code: cleanCode });
      setRevealedPassword(data.password || '');
      setPwStep('revealed');
    } catch (err) {
      setPwError(err.message || 'Onay kodu doğrulanamadı.');
    } finally {
      setPwBusy(false);
    }
  }

  async function handleCopyPassword() {
    if (!revealedPassword) return;
    try {
      await navigator.clipboard.writeText(revealedPassword);
      setPwCopied(true);
      setTimeout(() => setPwCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  const statCards = [
    {
      label: 'Toplam Kayıtlı Hesap',
      value: stats.total,
      icon: Users,
      tone: 'text-[#7e54f1] bg-[#2e60e0]/15',
    },
    {
      label: 'Aktif Hesap',
      value: stats.active,
      icon: UserCheck,
      tone: 'text-emerald-400 bg-emerald-500/10',
    },
    {
      label: 'Askıya Alınan',
      value: stats.suspended,
      icon: UserX,
      tone: 'text-rose-400 bg-rose-500/10',
    },
    {
      label: 'Yönetici Yetkili',
      value: stats.admins + (rootAdmin ? 1 : 0),
      icon: ShieldCheck,
      tone: 'text-amber-400 bg-amber-500/10',
    },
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

      {/* Primary System Admin Card */}
      {rootAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#7e54f1]/30 bg-[#734ae5]/10 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#734ae5]/25 text-amber-300">
              <Crown className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">{rootAdmin.full_name}</span>
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300 ring-1 ring-inset ring-amber-500/30">
                  Ana Yönetici (Sistem)
                </span>
              </div>
              <p className="text-xs text-slate-300">{rootAdmin.email}</p>
            </div>
          </div>
          <span className="text-[11px] text-slate-400">
            Ortam değişkenlerinden tanımlı korumalı sistem hesabı
          </span>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="E-posta, ad soyad veya askıya alma sebebi ara..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-[#7e54f1] focus:outline-none"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-[#7e54f1] focus:outline-none"
          >
            <option value="">Tüm Yetkiler</option>
            <option value="admin">Yönetici (Admin)</option>
            <option value="user">Standart Üye</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-[#7e54f1] focus:outline-none"
          >
            <option value="">Tüm Durumlar</option>
            <option value="active">Aktif</option>
            <option value="suspended">Askıya Alınan</option>
          </select>
        </div>

        <button
          type="button"
          onClick={loadUsers}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Yenile
        </button>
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
                <th className="px-4 py-3.5">Kullanıcı</th>
                <th className="px-4 py-3.5">Yetki</th>
                <th className="px-4 py-3.5">Durum</th>
                <th className="px-4 py-3.5">Lisanslar</th>
                <th className="px-4 py-3.5">Tarihler</th>
                <th className="px-4 py-3.5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Kayıtlı hesaplar yükleniyor...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Kriterlere uygun kayıtlı hesap bulunamadı.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isBusy = busyId === u.id;
                  const isSelf = currentAdminUserId === u.id;
                  const isAdmin = u.role === 'admin';

                  return (
                    <tr key={u.id} className="transition hover:bg-slate-800/30">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">
                            {u.full_name || 'İsimsiz Üye'}
                          </span>
                          {isSelf && (
                            <span className="rounded-md bg-[#2e60e0]/25 px-1.5 py-0.5 text-[10px] font-semibold text-blue-200">
                              Sen
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-400">{u.email}</div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <select
                            value={u.role || 'user'}
                            disabled={isBusy || isSelf}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                            title={
                              isSelf
                                ? 'Kendi yetkinizi değiştiremezsiniz'
                                : 'Kullanıcı yetkisini değiştir'
                            }
                            className={`rounded-lg border bg-slate-950 px-2.5 py-1 text-[11px] font-semibold focus:border-[#7e54f1] focus:outline-none disabled:opacity-50 ${
                              isAdmin
                                ? 'border-amber-500/40 text-amber-300'
                                : 'border-slate-700 text-slate-200'
                            }`}
                          >
                            <option value="user">Standart Üye</option>
                            <option value="admin">Yönetici (Admin)</option>
                          </select>
                          {isAdmin && <Shield className="h-3.5 w-3.5 text-amber-400" />}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        {u.is_suspended ? (
                          <div>
                            <span className="inline-flex rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300 ring-1 ring-inset ring-rose-500/30">
                              Askıya Alındı
                            </span>
                            {u.suspended_reason && (
                              <div
                                className="mt-1 max-w-[220px] truncate text-[11px] text-rose-300/80"
                                title={u.suspended_reason}
                              >
                                Sebep: {u.suspended_reason}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-500/30">
                            Aktif
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 px-2 py-1 font-mono text-[11px] text-slate-300">
                          <KeyRound className="h-3 w-3 text-[#7e54f1]" />
                          {u.license_count || 0}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-[11px] text-slate-400">
                        <div>Kayıt: {formatDate(u.created_at)}</div>
                        <div>Son Giriş: {formatDate(u.last_login_at)}</div>
                        {u.suspended_at && (
                          <div className="text-rose-300/80">
                            Askı: {formatDate(u.suspended_at)}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy || isSelf}
                            onClick={() => openSupportModal(u)}
                            className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-300 transition hover:bg-cyan-500 hover:text-slate-950 disabled:opacity-40"
                            title={
                              isSelf
                                ? 'Kendi hesabınız için destek erişimi açamazsınız'
                                : 'Kullanıcı e-posta onayıyla geçici olarak hesaba geç'
                            }
                          >
                            <LifeBuoy className="h-3.5 w-3.5" />
                            Hesaba Geç
                          </button>

                          <button
                            type="button"
                            disabled={isBusy || isSelf}
                            onClick={() => openPasswordModal(u)}
                            className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-violet-300 transition hover:bg-violet-500 hover:text-white disabled:opacity-40"
                            title={
                              isSelf
                                ? 'Kendi şifreniz için bu işlemi kullanamazsınız'
                                : u.has_recoverable_password
                                  ? 'Kullanıcı e-posta onayıyla şifreyi tek seferlik gör'
                                  : 'Kullanıcı tekrar giriş yaptıktan sonra şifre görüntülenebilir'
                            }
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Şifre Gör
                          </button>

                          {u.is_suspended ? (
                            <button
                              type="button"
                              disabled={isBusy || isSelf}
                              onClick={() => handleUnsuspend(u)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500 hover:text-slate-950 disabled:opacity-50"
                              title="Askıyı kaldır ve hesabı aktif et"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Aktif Et
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy || isSelf}
                              onClick={() => {
                                setSuspendTarget(u);
                                setSuspendReason('');
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500 hover:text-slate-950 disabled:opacity-50"
                              title={
                                isSelf
                                  ? 'Kendi hesabınızı askıya alamazsınız'
                                  : 'Hesabı askıya al'
                              }
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Askıya Al
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy || isSelf}
                            onClick={() => handleDelete(u)}
                            className="rounded-lg border border-slate-800 p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-40"
                            title={
                              isSelf ? 'Kendi hesabınızı silemezsiniz' : 'Hesabı Kalıcı Olarak Sil'
                            }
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

      {/* One-Time Password View (Email OTP) Modal */}
      {pwTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-violet-500/30 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                  <Eye className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-white">Tek Seferlik Şifre Görüntüleme</h3>
              </div>
              <button
                type="button"
                onClick={closePasswordModal}
                disabled={pwBusy}
                className="text-slate-400 hover:text-white disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {pwStep !== 'revealed' && (
              <div className="mt-3 rounded-xl border border-violet-500/25 bg-violet-500/10 p-3 text-[11px] leading-relaxed text-violet-200">
                <span className="font-mono text-white">{pwTarget.email}</span> adresine 6 haneli tek
                seferlik onay kodu gönderilir. Kullanıcı kodu paylaştığında şifre{' '}
                <strong>yalnızca 1 kez</strong> görüntülenir.
              </div>
            )}

            {!pwTarget.has_recoverable_password && pwStep === 'request' && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  Bu hesap önceki sistemle oluşturulduğu için henüz şifreli kopyası yok. Kullanıcı
                  hesabına bir kez giriş yaptıktan sonra şifre görüntülenebilir.
                </span>
              </div>
            )}

            {pwError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{pwError}</span>
              </div>
            )}

            {pwStep === 'request' && (
              <form onSubmit={handleRequestPasswordCode} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Talep Sebebi (kullanıcıya giden e-postada görünür, isteğe bağlı)
                  </label>
                  <input
                    type="text"
                    value={pwReason}
                    onChange={(e) => setPwReason(e.target.value)}
                    placeholder="Örn: Kullanıcı desteği / giriş sorunu kontrolü"
                    maxLength={300}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={closePasswordModal}
                    disabled={pwBusy}
                    className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={pwBusy || !pwTarget.has_recoverable_password}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-violet-500 px-4 py-2 text-xs font-bold text-white hover:bg-violet-400 disabled:opacity-50"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {pwBusy ? 'Gönderiliyor...' : 'Onay Kodu Gönder'}
                  </button>
                </div>
              </form>
            )}

            {pwStep === 'verify' && (
              <form onSubmit={handleVerifyPasswordCode} className="mt-4 space-y-4">
                {pwInfo && (
                  <div className="rounded-xl border border-violet-500/25 bg-violet-500/10 p-3 text-xs text-violet-200">
                    {pwInfo}
                  </div>
                )}

                {pwDevCode && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                    <strong>Geliştirici Modu Kodu:</strong>{' '}
                    <span className="font-mono font-bold tracking-widest text-white">
                      {pwDevCode}
                    </span>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Kullanıcının Paylaştığı 6 Haneli Tek Seferlik Kod
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    value={pwCode}
                    onChange={(e) => setPwCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center font-mono text-xl font-bold tracking-[0.4em] text-violet-300 placeholder-slate-600 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleRequestPasswordCode()}
                    disabled={pwBusy}
                    className="text-xs font-medium text-slate-400 underline-offset-4 hover:text-violet-300 hover:underline disabled:opacity-50"
                  >
                    Yeni Kod Gönder
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={closePasswordModal}
                      disabled={pwBusy}
                      className="rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                    >
                      İptal
                    </button>
                    <button
                      type="submit"
                      disabled={pwBusy || pwCode.length !== 6}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-violet-500 px-4 py-2 text-xs font-bold text-white hover:bg-violet-400 disabled:opacity-60"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {pwBusy ? 'Doğrulanıyor...' : 'Şifreyi Göster'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {pwStep === 'revealed' && (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  Onay kodu doğrulandı ve tek seferlik kullanım tamamlandı. Pencereyi kapattığınızda
                  şifreyi tekrar görmek için yeni bir onay kodu gerekir.
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">
                    {pwTarget.email} — Hesap Şifresi
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-violet-500/40 bg-slate-950 px-3.5 py-3">
                    <span className="flex-1 select-all break-all font-mono text-base font-bold text-white">
                      {revealedPassword}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyPassword}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-violet-500/50 hover:text-white"
                    >
                      {pwCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Kopyalandı
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Kopyala
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={closePasswordModal}
                    className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                  >
                    Kapat ve Gizle
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Support Access (KVKK-Compliant One-Time OTP) Modal */}
      {supportTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-cyan-500/30 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                  <LifeBuoy className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-white">Tek Seferlik Destek Erişimi</h3>
              </div>
              <button
                type="button"
                onClick={closeSupportModal}
                disabled={supportBusy}
                className="text-slate-400 hover:text-white disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-[11px] leading-relaxed text-emerald-200">
              <strong>KVKK Uyumlu Akış:</strong> Kullanıcının şifresi hiçbir şekilde görüntülenmez.{' '}
              <span className="font-mono text-white">{supportTarget.email}</span> adresine 6 haneli
              tek seferlik onay kodu gider; kullanıcı kodu paylaştığında 15 dakikalık geçici destek
              oturumu açılır.
            </div>

            {supportError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{supportError}</span>
              </div>
            )}

            {supportStep === 'request' ? (
              <form onSubmit={handleRequestSupportCode} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Destek Sebebi (kullanıcıya giden e-postada görünür, isteğe bağlı)
                  </label>
                  <input
                    type="text"
                    value={supportReason}
                    onChange={(e) => setSupportReason(e.target.value)}
                    placeholder="Örn: Lisans indirme hatası kontrolü"
                    maxLength={300}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={closeSupportModal}
                    disabled={supportBusy}
                    className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={supportBusy}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {supportBusy ? 'Gönderiliyor...' : 'Onay Kodu Gönder'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifySupportCode} className="mt-4 space-y-4">
                {supportInfo && (
                  <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3 text-xs text-cyan-200">
                    {supportInfo}
                  </div>
                )}

                {supportDevCode && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                    <strong>Geliştirici Modu Kodu:</strong>{' '}
                    <span className="font-mono font-bold tracking-widest text-white">
                      {supportDevCode}
                    </span>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Kullanıcının Paylaştığı 6 Haneli Tek Seferlik Kod
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    value={supportCode}
                    onChange={(e) => setSupportCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center font-mono text-xl font-bold tracking-[0.4em] text-cyan-300 placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleRequestSupportCode()}
                    disabled={supportBusy}
                    className="text-xs font-medium text-slate-400 underline-offset-4 hover:text-cyan-300 hover:underline disabled:opacity-50"
                  >
                    Yeni Kod Gönder
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={closeSupportModal}
                      disabled={supportBusy}
                      className="rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                    >
                      İptal
                    </button>
                    <button
                      type="submit"
                      disabled={supportBusy || supportCode.length !== 6}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
                    >
                      {supportBusy ? 'Doğrulanıyor...' : 'Hesaba Geç'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Suspend Account Modal */}
      {suspendTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleConfirmSuspend}
            className="w-full max-w-md rounded-2xl border border-amber-500/30 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Hesabı Askıya Al</h3>
              <button
                type="button"
                onClick={() => setSuspendTarget(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-300">
              <strong className="text-white">{suspendTarget.email}</strong> hesabı askıya alınacak.
              Kullanıcı siteye giriş yapamayacak ve aktif oturumu sonlandırılacaktır.
            </p>
            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Askıya Alma Sebebi (isteğe bağlı)
              </label>
              <input
                type="text"
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                placeholder="Örn: Kural ihlali veya şüpheli etkinlik"
                maxLength={300}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSuspendTarget(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={busyId === suspendTarget.id}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500 disabled:opacity-60"
              >
                <Ban className="h-3.5 w-3.5" />
                Hesabı Askıya Al
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
