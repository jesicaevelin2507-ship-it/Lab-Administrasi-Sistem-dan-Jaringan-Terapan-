import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, CheckCircle2, MessageCircle } from 'lucide-react';
import { formatRupiah, formatDate, generateWhatsAppLink } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export default function PackageDetailModal({ pkg, settings, onClose }) {
  if (!pkg) return null;
  const { t, lang } = useLanguage();

  const readySchedules = (pkg.schedules || []).filter(s => s.status === 'READY');
  const [selectedScheduleId, setSelectedScheduleId] = useState(
    readySchedules[0]?.id || ''
  );

  const activeSchedule = readySchedules.find(s => String(s.id) === String(selectedScheduleId)) || readySchedules[0];

  const operationalHours = activeSchedule
    ? `${activeSchedule.start_time?.slice(0, 5)} - ${activeSchedule.end_time?.slice(0, 5)} WIB`
    : t('contactAdminSched');

  const scheduleDateStr = activeSchedule
    ? formatDate(activeSchedule.schedule_date, lang)
    : (lang === 'en' ? 'Choose Your Date' : 'Tentukan Tanggal Anda');

  const waLink = generateWhatsAppLink(
    settings?.whatsapp_number,
    pkg.package_name,
    scheduleDateStr,
    operationalHours,
    pkg.price,
    lang
  );

  const visitItems = (pkg.visit_list || '')
    .split(',')
    .map(v => v.trim())
    .filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col">
        {/* Modal Header Image */}
        <div className="relative h-64 sm:h-72 w-full bg-slate-900 shrink-0">
          <img
            src={pkg.image_url || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80'}
            alt={pkg.package_name}
            className="w-full h-full object-cover filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-md transition"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Title & Price on Image */}
          <div className="absolute bottom-4 left-6 right-6 text-white">
            <span className="text-xs bg-sky-500 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              {t('openTripBadge')}
            </span>
            <h3 className="text-2xl sm:text-3xl font-black mt-2 leading-tight">
              {pkg.package_name}
            </h3>
            <p className="text-emerald-300 font-extrabold text-xl sm:text-2xl mt-1">
              {formatRupiah(pkg.price, lang)} <span className="text-xs text-slate-300 font-normal">{t('perPerson')}</span>
            </p>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700">
          {/* Description */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              {t('modalPackageDetails')}
            </h4>
            <p className="text-sm leading-relaxed text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {pkg.description}
            </p>
          </div>

          {/* Complete Itinerary Destinasi */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              {t('modalItineraryList')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {visitItems.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-sky-50/60 border border-sky-100 text-xs font-medium text-slate-800"
                >
                  <MapPin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Ready Schedules Picker */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>{t('modalSelectSchedule')}</span>
              <span className="text-emerald-600 font-bold text-[11px]">
                {readySchedules.length} {t('modalAvailableDates')}
              </span>
            </h4>

            {readySchedules.length === 0 ? (
              <p className="text-xs text-amber-700 bg-amber-50 p-3 rounded-xl border border-amber-200">
                {t('modalNoReadySched')}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {readySchedules.map((s) => {
                  const isSelected = String(s.id) === String(selectedScheduleId);
                  const rem = Math.max(0, s.quota - s.booked_quota);
                  return (
                    <div
                      key={s.id}
                      onClick={() => setSelectedScheduleId(s.id)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-sky-500 bg-sky-50/80 ring-2 ring-sky-500/30'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-sky-600" />
                          {formatDate(s.schedule_date, lang)}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          {rem} {t('seatsLeft')}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          {s.start_time?.slice(0, 5)} - {s.end_time?.slice(0, 5)} WIB
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Included Features */}
          <div className="border-t border-slate-100 pt-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              {t('modalIncludedFeatures')}
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {t('featureAcJeep')}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {t('featureTickets')}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {t('featureGuide')}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {t('featureDocumentation')}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer / WhatsApp Booking */}
        <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div>
            <span className="text-[11px] text-slate-500 block font-medium">{t('selectedScheduleLabel')}</span>
            <span className="text-xs font-bold text-slate-800">
              {scheduleDateStr} ({operationalHours})
            </span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
            >
              {t('close')}
            </button>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-600/30 transition active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t('bookViaWAInstant')}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
