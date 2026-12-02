import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  KeyRound,
  Package,
  HardDriveUpload,
  LogOut,
  ExternalLink,
  ShieldCheck,
  LogIn,
  Terminal,
  Globe,
} from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import LicensesTab from './LicensesTab.jsx';
import InstallersTab from './InstallersTab.jsx';
import ProductsTab from './ProductsTab.jsx';
import ReferencesTab from './ReferencesTab.jsx';

export default function AdminPage() {
  const [authState, setAuthState] = useState('checking'); // checking | unauthenticated | authenticated
  const [activeTab, setActiveTab] = useState('licenses');
  const { openAuthModal, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .adminMe()
      .then(() => setAuthState('authenticated'))
      .catch(() => setAuthState('unauthenticated'));
  }, []);

  async function handleLogout() {
    await logout();
    await api.adminLogout().catch(() => {});
    setAuthState('unauthenticated');
    navigate('/');
  }

  function handleOpenUnifiedLogin() {
    navigate('/');
    setTimeout(() => openAuthModal('login'), 50);
  }

  if (authState === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        Yönetici oturumu kontrol ediliyor...
      </div>
    );
  }

  if (authState !== 'authenticated') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 bg-grid-pattern px-4">
        <div className="w-full max-w-sm rounded-3xl border border-slate-800 bg-slate-900/90 p-8 text-center shadow-2xl backdrop-blur-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 shadow-lg shadow-cyan-500/20">
            <ShieldCheck className="h-6 w-6 stroke-[2.2]" />
          </div>
          <h1 className="mt-4 text-lg font-extrabold text-white">
            BN<span className="text-cyan-400">DEVS</span> Yönetim Paneli
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Admin paneline erişmek için normal <strong>Giriş Yap</strong> ekranından yönetici
            e-posta ve şifrenizle giriş yapıp e-postanıza gelen 6 haneli doğrulama kodunu
            onaylayın.
          </p>

          <button
            type="button"
            onClick={handleOpenUnifiedLogin}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400"
          >
            <LogIn className="h-4 w-4" />
            Giriş Yap Ekranını Aç
          </button>

          <div className="mt-5 border-t border-slate-800 pt-4">
            <Link to="/" className="text-xs text-slate-400 hover:text-cyan-400">
              ← Ana Sayfaya Dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'licenses', label: 'Lisans Yönetimi', icon: KeyRound },
    { id: 'installers', label: 'Setup (.exe) Paketleri', icon: HardDriveUpload },
    { id: 'products', label: 'Ürün Yönetimi', icon: Package },
    { id: 'references', label: 'Referans Siteler', icon: Globe },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950">
              <Terminal className="h-5 w-5 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-sm font-extrabold tracking-tight text-white">
                BN<span className="text-cyan-400">DEVS</span> Admin Paneli
              </span>
              <span className="block text-[11px] text-slate-400">
                Ürün, Setup & Lisans Kontrol Merkezi
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Siteyi Gör</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıkış
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="border-t border-slate-900 bg-slate-950/60">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold transition ${
                    active
                      ? 'border-cyan-400 text-cyan-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {activeTab === 'licenses' && <LicensesTab />}
        {activeTab === 'installers' && <InstallersTab />}
        {activeTab === 'products' && <ProductsTab />}
        {activeTab === 'references' && <ReferencesTab />}
      </main>
    </div>
  );
}
