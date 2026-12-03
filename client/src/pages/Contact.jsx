import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Clock,
  ChevronDown,
  MessageSquare,
  Sparkles,
  User,
} from 'lucide-react';
import { api } from '../api/client.js';
import {
  PageTransition,
  Reveal,
  TiltSpotlightCard,
  MagneticWrap,
} from '../components/fx/MotionPrimitives.jsx';

const TOPICS = [
  'Sınırsız Lisans',
  'Kurumsal Kurulum',
  'Teknik Destek',
  'Özel Yazılım Talebi',
];

const FAQS = [
  {
    q: 'Uygulamayı indirmek için neden kayıt olmam gerekiyor?',
    a: 'Kayıt ve e-posta doğrulaması sayesinde yazılım dağıtımı güvenli tutulur, lisanslarınız hesabınızla düzenli biçimde yönetilir ve güncelleme bildirimlerini alabilirsiniz.',
  },
  {
    q: 'İndirme sırasında belirlediğim e-posta ve şifre ne işe yarar?',
    a: 'Bu bilgiler masaüstü uygulamayı kurup ilk kez açtığınızda lisansınızı aktifleştirmek için kullanılır. İsterseniz site hesabınızla aynı e-postayı, isterseniz ayrı bir e-posta yazabilirsiniz.',
  },
  {
    q: 'Deneme sürümünden Sınırsız lisansa nasıl geçebilirim?',
    a: 'İletişim formundan "Sınırsız Lisans" konusunu seçerek bize ulaşabilirsiniz. Onay sonrası mevcut lisansınız anında Sınırsız pakete yükseltilir.',
  },
  {
    q: 'Kurulum dosyasını tekrar indirmem gerekir mi?',
    a: 'Lisans planınız sunucu tarafından yükseltildiğinde veya güncellendiğinde masaüstü uygulamanız bulut kontrolü ile değişikliği otomatik olarak algılar.',
  },
];

export default function Contact() {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const [copiedMail, setCopiedMail] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  function copyEmail() {
    navigator.clipboard.writeText('iletisim@bndevs.com');
    setCopiedMail(true);
    setTimeout(() => setCopiedMail(false), 1800);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await api.sendContact({
        full_name: fullName,
        email,
        topic,
        message,
      });
      setSent(true);
      setFullName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err.message || 'Mesaj gönderilemedi.');
    } finally {
      setSending(false);
    }
  }

  return (
    <PageTransition>
      <div className="relative overflow-hidden">
        {/* Hero */}
        <section className="relative border-b border-slate-800/70 bg-grid-pattern py-16 md:py-24">
          <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-fuchsia-600/18 blur-3xl animate-aurora" />
          <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-violet-600/18 blur-3xl animate-aurora-delayed" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Destek & İletişim Aktif
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Bizimle{' '}
                <span className="animate-gradient-text">
                  İletişime Geçin
                </span>
              </h1>
            </Reveal>

            <Reveal delay={0.14}>
              <p className="mt-4 max-w-2xl text-base text-slate-300">
                Sınırsız lisans yükseltme, kurumsal çoklu kurulum, teknik destek veya yeni proje
                fikirleriniz için doğrudan mesaj gönderebilirsiniz.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Main Grid */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Info Cards */}
            <div className="space-y-4 lg:col-span-5">
              <Reveal>
                <TiltSpotlightCard className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                      <Mail className="h-5 w-5" />
                    </div>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-500/40 hover:text-cyan-300"
                    >
                      {copiedMail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" /> Kopyalandı
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Kopyala
                        </>
                      )}
                    </button>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-white">Doğrudan E-posta</h3>
                  <a
                    href="mailto:iletisim@bndevs.com"
                    className="mt-1 block font-mono text-sm text-cyan-400 hover:underline"
                  >
                    iletisim@bndevs.com
                  </a>
                  <p className="mt-2 text-xs text-slate-400">
                    Lisans ve teknik taleplerinize genellikle aynı gün içinde dönüş yapılır.
                  </p>
                </TiltSpotlightCard>
              </Reveal>

              <Reveal delay={0.08}>
                <TiltSpotlightCard className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                    <User className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-white">Geliştirici Ekip</h3>
                  <p className="mt-1 text-sm font-semibold text-slate-200">BNDEVS Software Studio</p>
                  <p className="mt-1 text-xs text-slate-400">
                    BNDEVS Yazılım & Mühendislik Çözümleri
                  </p>
                </TiltSpotlightCard>
              </Reveal>

              <Reveal delay={0.14}>
                <TiltSpotlightCard className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Clock className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-white">Destek Saatleri</h3>
                  <p className="mt-1 text-xs text-slate-300">Pazartesi – Cumartesi: 09:00 – 20:00</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Acil lisans & kurulum desteği için formdan öncelikli bildirim gönderebilirsiniz.
                  </p>
                </TiltSpotlightCard>
              </Reveal>
            </div>

            {/* Right Interactive Contact Form */}
            <Reveal delay={0.1} className="lg:col-span-7">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-7 backdrop-blur-md sm:p-8">
                <div className="flex items-center gap-2 text-cyan-400">
                  <MessageSquare className="h-4 w-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Hızlı Mesaj Formu
                  </span>
                </div>
                <h2 className="mt-2 text-2xl font-bold text-white">Size Nasıl Yardımcı Olabiliriz?</h2>

                <AnimatePresence mode="wait">
                  {sent ? (
                    <motion.div
                      key="sent"
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                        className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400"
                      >
                        <CheckCircle2 className="h-8 w-8" />
                      </motion.div>
                      <h3 className="mt-4 text-lg font-bold text-white">Mesajınız İletildi!</h3>
                      <p className="mt-2 text-xs text-emerald-200/80">
                        Talebiniz BNDEVS veritabanına kaydedildi. En kısa sürede e-posta üzerinden
                        dönüş yapılacaktır.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSent(false)}
                        className="mt-5 rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
                      >
                        Yeni Mesaj Gönder
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onSubmit={handleSubmit}
                      className="mt-6 space-y-5"
                    >
                      {/* Animated Topic Chips */}
                      <div>
                        <label className="mb-2 block text-xs font-medium text-slate-300">
                          Konu Seçin
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {TOPICS.map((t) => {
                            const active = topic === t;
                            return (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setTopic(t)}
                                className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                                  active
                                    ? 'text-slate-950'
                                    : 'border border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="contact-topic-pill"
                                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                                    className="absolute inset-0 rounded-xl bg-cyan-400"
                                  />
                                )}
                                <span className="relative z-10">{t}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {error && (
                        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                          <span>{error}</span>
                        </div>
                      )}

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-medium text-slate-300">
                            Ad Soyad
                          </label>
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Adınız Soyadınız"
                            className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-medium text-slate-300">
                            E-posta Adresi
                          </label>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="ornek@firma.com"
                            className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-300">
                          Mesajınız
                        </label>
                        <textarea
                          rows={4}
                          required
                          minLength={10}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Talebinizi veya sorunuzu kısaca açıklayın..."
                          className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                        />
                      </div>

                      <MagneticWrap className="w-full">
                        <button
                          type="submit"
                          disabled={sending}
                          className="shimmer-btn relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-cyan-500 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:bg-cyan-400 disabled:opacity-60"
                        >
                          <Send className="h-4 w-4" />
                          {sending ? 'Gönderiliyor...' : 'Mesajı Gönder'}
                        </button>
                      </MagneticWrap>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Animated FAQ Accordion */}
        <section className="border-t border-slate-800/70 bg-slate-900/30 py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <Reveal className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" /> Sıkça Sorulan Sorular
              </span>
              <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Merak Edilenler</h2>
            </Reveal>

            <div className="mt-8 space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <Reveal key={idx} delay={idx * 0.06}>
                    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white transition hover:text-cyan-300"
                      >
                        <span>{item.q}</span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.25 }}
                          className="shrink-0 text-cyan-400"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </motion.span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-slate-800/80 px-5 py-4 text-xs leading-relaxed text-slate-300">
                              {item.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
