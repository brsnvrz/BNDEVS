import React, { useEffect } from 'react';
import { Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import AuthModal from './components/AuthModal.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ParticleBackground from './components/fx/ParticleBackground.jsx';
import MatrixRain from './components/fx/MatrixRain.jsx';
import FloatingShapes from './components/fx/FloatingShapes.jsx';
import CursorSpotlight from './components/fx/CursorSpotlight.jsx';
import CursorTrail from './components/fx/CursorTrail.jsx';
import ScrollProgress from './components/fx/ScrollProgress.jsx';
import IntroSplash from './components/fx/IntroSplash.jsx';
import ClickBurst from './components/fx/ClickBurst.jsx';
import FloatingScrollTop from './components/fx/FloatingScrollTop.jsx';
import CommandPalette from './components/fx/CommandPalette.jsx';
import FloatingFxHud from './components/fx/FloatingFxHud.jsx';
import HumanoidBackdrop from './components/fx/HumanoidBackdrop.jsx';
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
    <div className="relative flex min-h-screen flex-col text-violet-50">
      <IntroSplash />
      <ScrollProgress />
      <ParticleBackground />
      <MatrixRain />
      <FloatingShapes />
      <HumanoidBackdrop />
      <CursorSpotlight />
      <CursorTrail />
      <ClickBurst />
      <div className="relative z-20 flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
      <FloatingFxHud />
      <FloatingScrollTop />
      <CommandPalette />
      <AuthModal />
    </div>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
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
      </ThemeProvider>
    </LanguageProvider>
  );
}
