import React from 'react';
import { Star, Quote } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function TestimonialsSection() {
  const { t, lang } = useLanguage();

  const testimonialsEn = [
    {
      name: 'Rangga Prawira',
      role: 'Traveler from Jakarta',
      trip: 'Open Trip Bromo Sunrise',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      comment: 'My first time joining a solo open trip and it was incredible! The Daloka guide was super friendly, jeep pickup was right on time, and the photography was top-notch!'
    },
    {
      name: 'Clarissa Natalia',
      role: 'Content Creator from Surabaya',
      trip: 'Sailing Komodo Island 3D2N',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
      comment: 'The liveaboard boat was spotless, delicious fresh food throughout the journey, and guide Marcela expertly guided our Padar Island sunrise trek. Super transparent scheduling!'
    },
    {
      name: 'Dimas Wicaksono',
      role: 'Photographer from Bandung',
      trip: 'Nusa Penida Exotic Escape',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      comment: 'Booking via WhatsApp took literally 2 minutes to get an official invoice and confirmed slot. Kelingking Beach and Diamond Beach were simply breathtaking!'
    }
  ];

  const testimonialsId = [
    {
      name: 'Rangga Prawira',
      role: 'Wisatawan Jakarta',
      trip: 'Open Trip Bromo Sunrise',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      comment: 'Pengalaman pertama ikut open trip sendirian tapi seru banget! Pemandu Daloka ramah banget, jemputan jeep on-time, dan foto-fotonya profesional abis. Fix bakal langganan!'
    },
    {
      name: 'Clarissa Natalia',
      role: 'Content Creator Surabaya',
      trip: 'Sailing Komodo Island 3D2N',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
      comment: 'Kapal liveaboard-nya bersih, makanan selama trip enak, dan guide Marcela sangat cekatan mengarahkan sudut trekking di Pulau Padar. Sistem jadwalnya transparan banget!'
    },
    {
      name: 'Dimas Wicaksono',
      role: 'Traveler Bandung',
      trip: 'Nusa Penida Exotic Escape',
      rating: 5,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      comment: 'Pesan lewat WhatsApp fast-response hitungan menit sudah dapat invoice resmi dan konfirmasi slot. Kelingking Beach dan Diamond Beach luar biasa indahnya.'
    }
  ];

  const testimonials = lang === 'en' ? testimonialsEn : testimonialsId;

  return (
    <section id="testimoni" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-sky-600 uppercase tracking-widest bg-sky-50 px-3.5 py-1.5 rounded-full border border-sky-200">
            {t('storiesBadge')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-3">
            {t('testimonialsTitle')}
          </h2>
          <p className="mt-3 text-slate-600 text-base leading-relaxed">
            {t('testimonialsSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((tItem, idx) => (
            <div
              key={idx}
              className="bg-slate-50/80 rounded-3xl p-8 border border-slate-200/90 flex flex-col justify-between hover:border-sky-300 transition duration-300 relative"
            >
              <Quote className="w-10 h-10 text-sky-200 absolute top-6 right-6" />

              <div>
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(tItem.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed italic relative z-10">
                  "{tItem.comment}"
                </p>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-200/80 flex items-center gap-3">
                <img
                  src={tItem.avatar}
                  alt={tItem.name}
                  className="w-12 h-12 rounded-full object-cover border border-slate-300 shrink-0"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{tItem.name}</h4>
                  <p className="text-xs text-slate-500">{tItem.role}</p>
                  <span className="inline-block text-[11px] font-semibold text-sky-700 mt-0.5">
                    {tItem.trip}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
