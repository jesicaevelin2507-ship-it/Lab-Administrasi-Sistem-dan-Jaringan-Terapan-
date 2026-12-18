import React from 'react';
import { ShieldCheck, CalendarCheck, Wallet, HeartHandshake, Camera, Award } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function WhyChooseUsSection() {
  const { t } = useLanguage();

  const features = [
    {
      icon: <CalendarCheck className="w-7 h-7 text-sky-600" />,
      title: t('featGuaranteedTitle'),
      description: t('featGuaranteedDesc')
    },
    {
      icon: <ShieldCheck className="w-7 h-7 text-emerald-600" />,
      title: t('featLicensedTitle'),
      description: t('featLicensedDesc')
    },
    {
      icon: <Wallet className="w-7 h-7 text-amber-600" />,
      title: t('featPaymentTitle'),
      description: t('featPaymentDesc')
    },
    {
      icon: <Camera className="w-7 h-7 text-purple-600" />,
      title: t('featDocTitle'),
      description: t('featDocDesc')
    },
    {
      icon: <Award className="w-7 h-7 text-rose-600" />,
      title: t('featPricingTitle'),
      description: t('featPricingDesc')
    },
    {
      icon: <HeartHandshake className="w-7 h-7 text-cyan-600" />,
      title: t('featSupportTitle'),
      description: t('featSupportDesc')
    }
  ];

  return (
    <section id="keunggulan" className="py-20 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-sky-600 uppercase tracking-widest bg-sky-100/70 px-3.5 py-1.5 rounded-full border border-sky-200">
            {t('commitmentsBadge')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-3">
            {t('whyChooseTitle')}
          </h2>
          <p className="mt-3 text-slate-600 text-base leading-relaxed">
            {t('whyChooseSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl p-8 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-sky-300 transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-6 shadow-inner">
                {f.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
