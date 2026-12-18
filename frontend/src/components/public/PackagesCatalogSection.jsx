import React from 'react';
import { MapPin, Calendar, Clock, MessageCircle, Info, Sparkles } from 'lucide-react';
import { formatRupiah, formatDate, generateWhatsAppLink } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export default function PackagesCatalogSection({
  packages,
  settings,
  onOpenDetailModal
}) {
  const { t, lang } = useLanguage();

  return (
    <section id="katalog-paket" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-sky-600 uppercase tracking-widest bg-sky-50 px-3.5 py-1.5 rounded-full border border-sky-200">
            {t('popularCatalogBadge')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-3">
            {t('popularCatalogTitle')}
          </h2>
          <p className="mt-3 text-slate-600 text-base leading-relaxed">
            {t('popularCatalogSubtitle')}
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {(packages || []).map((pkg) => {
            const readySchedules = (pkg.schedules || []).filter(s => s.status === 'READY');
            const nearestSchedule = readySchedules[0];
            const operationalHours = nearestSchedule
              ? `${nearestSchedule.start_time?.slice(0, 5)} - ${nearestSchedule.end_time?.slice(0, 5)} WIB`
              : (lang === 'en' ? 'As Scheduled' : 'Sesuai Jadwal');
            const scheduleDateStr = nearestSchedule
              ? formatDate(nearestSchedule.schedule_date, lang)
              : (lang === 'en' ? 'Regular Schedule' : 'Jadwal Reguler');

            const waLink = generateWhatsAppLink(
              settings?.whatsapp_number,
              pkg.package_name,
              scheduleDateStr,
              operationalHours,
              pkg.price,
              lang
            );

            // Parse visit list
            const visitItems = (pkg.visit_list || '')
              .split(',')
              .map(v => v.trim())
              .filter(Boolean);

            return (
              <div
                key={pkg.id}
                className="group bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-sky-300 transition-all duration-300 flex flex-col"
              >
                {/* Package Image & Badge */}
                <div className="relative h-60 w-full overflow-hidden bg-slate-100">
                  <img
                    src={pkg.image_url || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80'}
                    alt={pkg.package_name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />

                  {/* Ready Badge */}
                  <div className="absolute top-4 left-4">
                    <span className="bg-sky-600 text-white font-bold text-xs px-3 py-1 rounded-full shadow-md flex items-center gap-1.5 backdrop-blur-sm">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" /> {t('openTripBadge')}
                    </span>
                  </div>

                  {/* Schedule availability badge */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white text-xs">
                    <span className="flex items-center gap-1 font-medium bg-black/40 px-2.5 py-1 rounded-lg backdrop-blur-md">
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                      {readySchedules.length > 0 ? `${readySchedules.length} ${t('availableSchedulesCount')}` : t('contactAdminSched')}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3
                      onClick={() => onOpenDetailModal(pkg)}
                      className="text-lg font-bold text-slate-900 group-hover:text-sky-600 transition cursor-pointer line-clamp-1"
                    >
                      {pkg.package_name}
                    </h3>

                    <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {pkg.description}
                    </p>

                    {/* Visit List Tags */}
                    <div className="mt-4">
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                        {t('highlightDestinations')}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {visitItems.slice(0, 3).map((item, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200/60 font-medium"
                          >
                            {item}
                          </span>
                        ))}
                        {visitItems.length > 3 && (
                          <span className="text-[11px] bg-sky-50 text-sky-700 px-2 py-1 rounded-lg font-semibold">
                            +{visitItems.length - 3} {t('moreDestinations')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom / Price & CTA */}
                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <div className="flex items-baseline justify-between mb-4">
                      <div>
                        <span className="text-[11px] text-slate-400 block font-medium">{t('pricePerParticipant')}</span>
                        <span className="text-xl font-black text-slate-900 group-hover:text-sky-700 transition">
                          {formatRupiah(pkg.price, lang)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenDetailModal(pkg)}
                        className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1 hover:underline"
                      >
                        <Info className="w-3.5 h-3.5" /> {t('viewItinerary')}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDetailModal(pkg)}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold py-2.5 px-3 rounded-xl transition"
                      >
                        {t('viewItinerary')}
                      </button>

                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 px-3 rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{t('bookWABtn')}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
