import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  KeyRound,
  Package,
  HardDriveUpload,
  LogOut,
  ExternalLink,
  LogIn,
  Globe,
  Users,
} from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import LicensesTab from './LicensesTab.jsx';
import AccountsTab from './AccountsTab.jsx';
import InstallersTab from './InstallersTab.jsx';
import ProductsTab from './ProductsTab.jsx';
import ReferencesTab from './ReferencesTab.jsx';
import BrandLogo from '../../components/BrandLogo.jsx';

export default function AdminPage() {
  const [authState, setAuthState] = useState('checking');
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
      <div className="admin-theme flex min-h-screen items-center justify-center font-mono text-xs text-zinc-400">
        Yönetici oturumu kontrol ediliyor...
      </div>
    );
  }

  if (authState !== 'authenticated') {
    return (
      <div className="admin-theme flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-sm rounded-lg border border-white/15 bg-[#0e0e0e] p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-16 w-20 items-center justify-center rounded-xl border border-[#22d3ee]/35 bg-[#121212] px-2.5">
            <BrandLogo className="h-9 w-auto drop-shadow-[0_0_12px_rgba(34,211,238,0.4)]" />
          </div>
          <h1 className="font-display mt-5 text-3xl tracking-wide text-white">
            BN<span className="animate-gradient-text">DEVS</span> ADMIN
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            Admin paneline erişmek için normal <strong>Giriş Yap</strong> ekranından yönetici
            e-posta ve şifrenizle giriş yapıp e-postanıza gelen 6 haneli doğrulama kodunu
            onaylayın.
          </p>

          <button
            type="button"
            onClick={handleOpenUnifiedLogin}
            className="theme-btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md py-2.5 text-xs font-extrabold uppercase tracking-wider transition"
          >
            <LogIn className="h-4 w-4" />
            Giriş Yap Ekranını Aç
          </button>

          <div className="mt-5 border-t border-white/10 pt-4">
            <Link to="/" className="font-mono text-xs text-zinc-400 transition hover:text-[#22d3ee]">
              ← Ana Sayfaya Dön
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'licenses', label: 'Lisans Yönetimi', icon: KeyRound },
    { id: 'accounts', label: 'Kayıtlı Hesaplar', icon: Users },
    { id: 'installers', label: 'Setup (.exe) Paketleri', icon: HardDriveUpload },
    { id: 'products', label: 'Ürün Yönetimi', icon: Package },
    { id: 'references', label: 'Referans Siteler', icon: Globe },
  ];

  return (
    <div className="admin-theme min-h-screen text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080808]/92 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 items-center justify-center rounded-md border border-white/15 bg-[#111111] px-2">
              <BrandLogo className="h-5 w-auto drop-shadow-[0_0_8px_rgba(34,211,238,0.35)]" />
            </div>
            <div>
              <span className="text-sm font-extrabold tracking-tight text-white">
                BN<span className="animate-gradient-text">DEVS</span>{' '}
                <span className="font-mono text-xs font-semibold text-zinc-400">ADMIN</span>
              </span>
              <span className="block font-mono text-[10px] text-zinc-500">
                Ürün, Setup &amp; Lisans Kontrol Merkezi
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#111111] px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-[#22d3ee] hover:text-[#22d3ee]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Siteyi Gör</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıkış
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="border-t border-white/[0.06] bg-[#080808]/80">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 font-mono text-xs font-semibold transition ${
                    active
                      ? 'border-[#22d3ee] text-[#22d3ee]'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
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
        {activeTab === 'accounts' && <AccountsTab />}
        {activeTab === 'installers' && <InstallersTab />}
        {activeTab === 'products' && <ProductsTab />}
        {activeTab === 'references' && <ReferencesTab />}
      </main>
    </div>
  );
}
