import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, LogOut, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api/client.js';

function formatRemaining(ms) {
  if (ms <= 0) return '00:00';
  const totalSec = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function SupportAccessBanner() {
  const { user, setUser, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [exiting, setExiting] = useState(false);
  const [remainingMs, setRemainingMs] = useState(null);

  const impersonation = user?.impersonation || null;

  useEffect(() => {
    if (!impersonation?.expiresAt) {
      setRemainingMs(null);
      return;
    }

    const update = () => {
      const diff = new Date(impersonation.expiresAt).getTime() - Date.now();
      setRemainingMs(Math.max(0, diff));
      if (diff <= 0) {
        refreshUser();
      }
    };

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [impersonation?.expiresAt, refreshUser]);

  if (!impersonation) return null;

  async function handleExit() {
    setExiting(true);
    try {
      const data = await api.adminExitSupportAccess();
      if (data?.user) {
        setUser(data.user);
      } else {
        await refreshUser();
      }
      navigate('/admin');
    } catch (err) {
      alert(err.message || 'Destek erişiminden çıkılamadı.');
      await refreshUser();
    } finally {
      setExiting(false);
    }
  }

  return (
    <div className="sticky top-0 z-[60] border-b border-cyan-500/40 bg-slate-950/95 px-4 py-2.5 text-xs text-slate-100 shadow-lg backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-2.5 py-1 text-[11px] font-bold text-cyan-300 ring-1 ring-inset ring-cyan-500/40">
            <ShieldAlert className="h-3.5 w-3.5" />
            Destek Erişimi Aktif
          </span>
          <span className="text-slate-300">
            <strong className="font-mono text-white">{user.email}</strong> hesabını geçici olarak
            görüntülüyorsunuz (şifre paylaşılmadı).
          </span>
          {remainingMs !== null && (
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
              <Clock className="h-3 w-3" />
              {formatRemaining(remainingMs)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleExit}
          disabled={exiting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" />
          {exiting ? 'Çıkılıyor...' : 'Yönetici Oturumuna Dön'}
        </button>
      </div>
    </div>
  );
}
