import React from 'react';
import { Compass, PhoneCall, Mail, MapPin, Globe, Share2, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function PublicFooter({ settings }) {
  const { t } = useLanguage();
  const cleanWaNumber = (settings?.whatsapp_number || '6281234567890').replace(/[^0-9]/g, '');

  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Brand info */}
          <div className="md:col-span-1.5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-cyan-400 flex items-center justify-center text-white shadow-md">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">{t('appName')}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t('footerAbout')}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-sky-600 text-slate-300 hover:text-white flex items-center justify-center transition"
                aria-label="Website"
              >
                <Globe className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-sky-600 text-slate-300 hover:text-white flex items-center justify-center transition"
                aria-label="Share"
              >
                <Share2 className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Destinasi Populer */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              {t('footerFeaturedDest')}
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>Open Trip Bromo Sunrise</li>
              <li>Sailing Komodo Island 3D2N</li>
              <li>Karimunjawa Island Hopping</li>
              <li>Nusa Penida Exotic West & East</li>
              <li>Derawan & Maratua Paradise</li>
              <li>Dieng Plateau Golden Sunrise</li>
            </ul>
          </div>

          {/* Ketentuan & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              {t('footerTravelerInfo')}
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>{t('footerTerms')}</li>
              <li>{t('footerRefund')}</li>
              <li>{t('footerSoloGuide')}</li>
              <li>{t('footerSafety')}</li>
              <li>{t('footerCertification')}</li>
            </ul>
          </div>

          {/* Kontak Operasional */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              {t('footerOffice')}
            </h4>
            <div className="space-y-2.5 text-xs text-slate-400">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>{settings?.company_address || 'Denpasar - Bali & Malang Raya'}</span>
              </p>
              <p className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href={`https://wa.me/${cleanWaNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  +{settings?.whatsapp_number || '6281234567890'} {t('footerWhatsAppOnly')}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{settings?.company_email || 'info@dalokatravel.id'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Copyright notice (strictly NO LOGIN LINK) */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Daloka Travel Agent. {t('allRightsReserved')}</p>
          <div className="flex items-center gap-2 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{t('encryptedSecurity')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
