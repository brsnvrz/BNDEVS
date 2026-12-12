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
import { useLanguage } from '../context/LanguageContext.jsx';
import {
  PageTransition,
  Reveal,
  TiltSpotlightCard,
  MagneticWrap,
} from '../components/fx/MotionPrimitives.jsx';

export default function Contact() {
  const { t } = useLanguage();
  const topics = t('contact.topics') || [];
  const faqs = t('contact.faqs') || [];

  const [topicIdx, setTopicIdx] = useState(0);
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
        topic: topics[topicIdx] || topics[0] || '',
        message,
      });
      setSent(true);
      setFullName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err.message || t('contact.sendError'));
    } finally {
      setSending(false);
    }
  }

  return (
    <PageTransition>
      <div className="relative overflow-hidden">
        {/* Hero */}
        <section className="relative border-b border-slate-800/70 bg-grid-pattern py-16 md:py-24">
          <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-[#734ae5]/18 blur-3xl animate-aurora" />
          <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-violet-600/18 blur-3xl animate-aurora-delayed" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                {t('contact.badge')}
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {t('contact.title1')}{' '}
                <span className="animate-gradient-text">{t('contact.title2')}</span>
              </h1>
            </Reveal>

            <Reveal delay={0.14}>
              <p className="mt-4 max-w-2xl text-base text-slate-300">{t('contact.desc')}</p>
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
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#734ae5]/15 text-[#7e54f1]">
                      <Mail className="h-5 w-5" />
                    </div>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#7e54f1]/45 hover:text-[#60a5fa]"
                    >
                      {copiedMail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" /> {t('contact.copied')}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> {t('contact.copy')}
                        </>
                      )}
                    </button>
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-white">{t('contact.directEmail')}</h3>
                  <a
                    href="mailto:iletisim@bndevs.com"
                    dir="ltr"
                    className="mt-1 block font-mono text-sm text-[#7e54f1] hover:underline"
                  >
                    iletisim@bndevs.com
                  </a>
                  <p className="mt-2 text-xs text-slate-400">{t('contact.emailNote')}</p>
                </TiltSpotlightCard>
              </Reveal>

              <Reveal delay={0.08}>
                <TiltSpotlightCard className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                    <User className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-white">{t('contact.devTeam')}</h3>
                  <p className="mt-1 text-sm font-semibold text-slate-200">
                    {t('contact.devTeamName')}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">{t('contact.devTeamSub')}</p>
                </TiltSpotlightCard>
              </Reveal>

              <Reveal delay={0.14}>
                <TiltSpotlightCard className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Clock className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-white">{t('contact.supportHours')}</h3>
                  <p className="mt-1 text-xs text-slate-300">{t('contact.supportSchedule')}</p>
                  <p className="mt-1 text-xs text-slate-500">{t('contact.supportUrgent')}</p>
                </TiltSpotlightCard>
              </Reveal>
            </div>

            {/* Right Form */}
            <Reveal delay={0.1} className="lg:col-span-7">
              <div className="aurora-border-card rounded-3xl p-7 backdrop-blur-md sm:p-8">
                <div className="flex items-center gap-2 text-[#7e54f1]">
                  <MessageSquare className="h-4 w-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    {t('contact.quickForm')}
                  </span>
                </div>
                <h2 className="mt-2 text-2xl font-bold text-white">{t('contact.howCanWeHelp')}</h2>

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
                      <h3 className="mt-4 text-lg font-bold text-white">
                        {t('contact.sentTitle')}
                      </h3>
                      <p className="mt-2 text-xs text-emerald-200/80">{t('contact.sentDesc')}</p>
                      <button
                        type="button"
                        onClick={() => setSent(false)}
                        className="theme-btn-primary mt-5 rounded-xl px-5 py-2.5 text-xs font-bold text-white transition"
                      >
                        {t('contact.sendNew')}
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
                      <div>
                        <label className="mb-2 block text-xs font-medium text-slate-300">
                          {t('contact.selectTopic')}
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {topics.map((label, idx) => {
                            const active = topicIdx === idx;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setTopicIdx(idx)}
                                className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                                  active
                                    ? 'text-white'
                                    : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:border-[#7e54f1]/45 hover:text-white'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="contact-topic-pill"
                                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                                    className="theme-btn-primary absolute inset-0 rounded-xl"
                                  />
                                )}
                                <span className="relative z-10">{label}</span>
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
                            {t('contact.fullName')}
                          </label>
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder={t('contact.fullNamePlaceholder')}
                            className="w-full rounded-xl border border-white/10 bg-[#05091a]/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-[#7e54f1]/70 focus:outline-none focus:ring-1 focus:ring-[#7e54f1]/60"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-medium text-slate-300">
                            {t('contact.email')}
                          </label>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t('contact.emailPlaceholder')}
                            className="w-full rounded-xl border border-white/10 bg-[#05091a]/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-[#7e54f1]/70 focus:outline-none focus:ring-1 focus:ring-[#7e54f1]/60"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-300">
                          {t('contact.message')}
                        </label>
                        <textarea
                          rows={4}
                          required
                          minLength={10}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder={t('contact.messagePlaceholder')}
                          className="w-full rounded-xl border border-white/10 bg-[#05091a]/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 transition focus:border-[#7e54f1]/70 focus:outline-none focus:ring-1 focus:ring-[#7e54f1]/60"
                        />
                      </div>

                      <MagneticWrap className="w-full">
                        <button
                          type="submit"
                          disabled={sending}
                          className="shimmer-btn theme-btn-primary relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl py-3.5 text-sm font-bold text-white transition disabled:opacity-60"
                        >
                          <Send className="h-4 w-4" />
                          {sending ? t('contact.sending') : t('contact.sendBtn')}
                        </button>
                      </MagneticWrap>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-slate-800/70 bg-slate-900/30 py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <Reveal className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2e60e0]/15 px-3 py-1 text-xs font-semibold text-[#60a5fa]">
                <Sparkles className="h-3.5 w-3.5" /> {t('contact.faqBadge')}
              </span>
              <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                {t('contact.faqTitle')}
              </h2>
            </Reveal>

            <div className="mt-8 space-y-3">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <Reveal key={idx} delay={idx * 0.06}>
                    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white transition hover:text-[#60a5fa]"
                      >
                        <span>{item.q}</span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.25 }}
                          className="shrink-0 text-[#7e54f1]"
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
