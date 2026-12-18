import React, { useState } from 'react';
import { Compass, PhoneCall, Menu, X, ShieldCheck } from 'lucide-react';
import { useLanguage, LanguageSwitcher } from '../../context/LanguageContext';

export default function PublicNavbar({ settings, onNavigateToSection }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, lang } = useLanguage();

  const navLinks = [
    { label: t('navHome'), id: 'beranda' },
    { label: t('navReadySchedules'), id: 'jadwal-ready' },
    { label: t('navCatalog'), id: 'katalog-paket' },
    { label: t('navWhyUs'), id: 'keunggulan' },
    { label: t('navTestimonials'), id: 'testimoni' },
    { label: t('navFaq'), id: 'faq' },
  ];

  const handleScroll = (id) => {
    setMobileMenuOpen(false);
    if (onNavigateToSection) {
      onNavigateToSection(id);
    } else {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const cleanWaNumber = (settings?.whatsapp_number || '6281234567890').replace(/[^0-9]/g, '');
  const waConsultMsg = lang === 'en'
    ? 'Hello Admin Daloka Travel, I would like to consult about open trip packages.'
    : 'Halo Admin Daloka Travel, saya ingin konsultasi paket open trip.';
  const waReserveMsg = lang === 'en'
    ? 'Hello Daloka Travel, I would like to reserve an open trip package.'
    : 'Halo Daloka Travel, saya ingin reservasi paket wisata open trip.';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm transition-all">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-sky-700 via-sky-800 to-indigo-900 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-slate-900 font-bold px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider">
              {t('trustedOpenTrip')}
            </span>
            <span className="hidden sm:inline text-sky-100">
              {t('topBannerNotice')}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="flex items-center gap-1 text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5" /> {t('licensedGuides')}
            </span>
            <a
              href={`https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(waConsultMsg)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-300 hover:text-white transition flex items-center gap-1 font-semibold"
            >
              <PhoneCall className="w-3 h-3" /> {t('contactAdmin')}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={() => handleScroll('beranda')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-sky-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform">
            <Compass className="w-6 h-6 animate-[spin_12s_linear_infinite]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-2xl font-black tracking-tight text-slate-900 font-sans">{t('appName')}</span>
              <span className="text-xs bg-sky-100 text-sky-800 font-bold px-2 py-0.5 rounded-full border border-sky-200">
                TRAVEL
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium tracking-wide">
              {t('appSubtitle')}
            </p>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleScroll(link.id)}
              className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-sky-600 hover:bg-sky-50/80 rounded-lg transition-colors"
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* Desktop Right Controls (Language Switcher + WhatsApp CTA - strictly NO Login link) */}
        <div className="hidden sm:flex items-center gap-3">
          <LanguageSwitcher />

          <a
            href={`https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(waReserveMsg)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm px-5 py-2.5 rounded-full shadow-md shadow-emerald-600/20 hover:shadow-lg hover:shadow-emerald-600/30 transition-all transform hover:-translate-y-0.5"
          >
            <PhoneCall className="w-4 h-4 text-emerald-200" />
            <span>{t('chatWhatsApp')}</span>
          </a>
        </div>

        {/* Mobile menu and Language Switcher */}
        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2 shadow-lg animate-fadeIn">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleScroll(link.id)}
              className="w-full text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-600 rounded-lg"
            >
              {link.label}
            </button>
          ))}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <a
              href={`https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(waConsultMsg)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white font-semibold text-sm px-4 py-3 rounded-xl shadow-md"
            >
              <PhoneCall className="w-4 h-4" /> {t('chatWhatsApp')}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
