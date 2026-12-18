import React, { useState } from 'react';
import { Calendar, Clock, Users, ArrowRight, MessageCircle, MapPin, CheckCircle2, Search } from 'lucide-react';
import { formatDate, formatRupiah, generateWhatsAppLink } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export default function ReadySchedulesSection({ schedules, settings, onSelectPackage }) {
  const [filterSearch, setFilterSearch] = useState('');
  const { t, lang } = useLanguage();

  // Filter ready schedules
  const readyList = (schedules || []).filter(s => {
    if (s.status !== 'READY') return false;
    if (!filterSearch) return true;
    const term = filterSearch.toLowerCase();
    const pkgName = s.package?.package_name?.toLowerCase() || '';
    const visitList = s.package?.visit_list?.toLowerCase() || '';
    return pkgName.includes(term) || visitList.includes(term);
  });

  return (
    <section id="jadwal-ready" className="py-20 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              {t('verifiedStatusBadge')}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              {t('readySchedulesTitle')}
            </h2>
            <p className="mt-2 text-slate-600 text-base max-w-2xl">
              {t('readySchedulesSubtitle')}
            </p>
          </div>

          {/* Quick Search in Ready Schedules */}
          <div className="w-full md:w-72">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder={t('searchSchedulePlaceholder')}
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* Unified Table for Desktop & Cards for Mobile */}
        {readyList.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-700">{t('noReadySchedulesTitle')}</h3>
            <p className="text-sm text-slate-500 mt-1">
              {t('noReadySchedulesDesc')}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200/90 overflow-hidden">
            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/80 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
                    <th className="py-4 px-6">{t('thTourPackage')}</th>
                    <th className="py-4 px-6">{t('thDateTime')}</th>
                    <th className="py-4 px-6">{t('thItineraryList')}</th>
                    <th className="py-4 px-6 text-center">{t('thRemainingQuota')}</th>
                    <th className="py-4 px-6 text-right">{t('thPricePerPax')}</th>
                    <th className="py-4 px-6 text-center">{t('thAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {readyList.map((sched) => {
                    const pkg = sched.package || {};
                    const remaining = Math.max(0, sched.quota - sched.booked_quota);
                    const operationalHours = `${sched.start_time?.slice(0, 5)} - ${sched.end_time?.slice(0, 5)} WIB`;
                    const waLink = generateWhatsAppLink(
                      settings?.whatsapp_number,
                      pkg.package_name,
                      formatDate(sched.schedule_date, lang),
                      operationalHours,
                      pkg.price,
                      lang
                    );

                    return (
                      <tr key={sched.id} className="hover:bg-sky-50/40 transition-colors">
                        {/* Package Info */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <img
                              src={pkg.image_url || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80'}
                              alt={pkg.package_name}
                              className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200"
                            />
                            <div>
                              <p className="font-bold text-slate-900 hover:text-sky-600 transition cursor-pointer" onClick={() => onSelectPackage && onSelectPackage(pkg)}>
                                {pkg.package_name}
                              </p>
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 mt-1">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {t('slotOpen')}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Date & Time */}
                        <td className="py-4 px-6 whitespace-nowrap">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 font-semibold text-slate-800">
                              <Calendar className="w-4 h-4 text-sky-600" />
                              <span>{formatDate(sched.schedule_date, lang)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>{operationalHours}</span>
                            </div>
                          </div>
                        </td>

                        {/* Destinations */}
                        <td className="py-4 px-6">
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed max-w-xs">
                            {pkg.visit_list || 'Itinerary'}
                          </p>
                        </td>

                        {/* Quota */}
                        <td className="py-4 px-6 text-center">
                          <div className="inline-block">
                            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
                              {remaining} / {sched.quota} {t('slotsRemaining')}
                            </span>
                            <div className="w-24 bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden mx-auto">
                              <div
                                className="bg-sky-500 h-full rounded-full"
                                style={{ width: `${Math.min(100, (sched.booked_quota / sched.quota) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* Price */}
                        <td className="py-4 px-6 text-right whitespace-nowrap">
                          <span className="text-base font-black text-sky-700">
                            {formatRupiah(pkg.price, lang)}
                          </span>
                          <span className="block text-[11px] text-slate-400">{t('perPerson')}</span>
                        </td>

                        {/* Action WhatsApp Book */}
                        <td className="py-4 px-6 text-center whitespace-nowrap">
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-sm hover:shadow transition active:scale-95"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>{t('bookWABtn')}</span>
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile / Tablet Cards View */}
            <div className="lg:hidden divide-y divide-slate-100">
              {readyList.map((sched) => {
                const pkg = sched.package || {};
                const remaining = Math.max(0, sched.quota - sched.booked_quota);
                const operationalHours = `${sched.start_time?.slice(0, 5)} - ${sched.end_time?.slice(0, 5)} WIB`;
                const waLink = generateWhatsAppLink(
                  settings?.whatsapp_number,
                  pkg.package_name,
                  formatDate(sched.schedule_date, lang),
                  operationalHours,
                  pkg.price,
                  lang
                );

                return (
                  <div key={sched.id} className="p-4 sm:p-5 space-y-3">
                    <div className="flex gap-3 items-start">
                      <img
                        src={pkg.image_url || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80'}
                        alt={pkg.package_name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                      />
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-900 text-sm">{pkg.package_name}</h4>
                        <div className="flex items-center gap-2 text-xs text-sky-700 font-medium mt-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{formatDate(sched.schedule_date, lang)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{operationalHours}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="font-semibold text-slate-700 block mb-0.5">{t('destinationsLabel')}</span>
                      {pkg.visit_list}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span className="text-xs font-semibold text-sky-800 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200">
                          {remaining} {t('seatsLeft')}
                        </span>
                        <div className="text-base font-black text-sky-700 mt-1">
                          {formatRupiah(pkg.price, lang)}
                          <span className="text-xs font-normal text-slate-400"> {t('perPerson')}</span>
                        </div>
                      </div>

                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition active:scale-95"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>{t('bookWABtn')}</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
