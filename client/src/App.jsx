import React, { useEffect } from 'react';
import { Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import AuthModal from './components/AuthModal.jsx';
import SupportAccessBanner from './components/SupportAccessBanner.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import FloatingScrollTop from './components/fx/FloatingScrollTop.jsx';
import Home from './pages/Home.jsx';
import Products from './pages/Products.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import References from './pages/References.jsx';
import AdminPage from './pages/admin/AdminPage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <div className="bg-dot-canvas relative flex min-h-screen flex-col text-zinc-50">
      <div className="relative z-20 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
      <FloatingScrollTop />
      <AuthModal />
    </div>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <LanguageProvider>
      <AuthProvider>
        <SupportAccessBanner />
        <ScrollToTop />
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/urunler" element={<Products />} />
              <Route path="/urunler/:slug" element={<ProductDetail />} />
              <Route path="/hakkimizda" element={<About />} />
              <Route path="/referanslar" element={<References />} />
              <Route path="/iletisim" element={<Contact />} />
            </Route>
            <Route path="/admin/*" element={<AdminPage />} />
          </Routes>
        </AnimatePresence>
      </AuthProvider>
    </LanguageProvider>
  );
}
