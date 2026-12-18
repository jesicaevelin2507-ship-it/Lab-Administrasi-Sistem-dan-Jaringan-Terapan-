import React from 'react';
import { Search, Calendar, DollarSign, Sparkles, ShieldCheck, Users, Award, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function HeroSection({
  searchKeyword,
  setSearchKeyword,
  selectedMonth,
  setSelectedMonth,
  maxPrice,
  setMaxPrice,
  onSearchSubmit,
  readyScheduleCount
}) {
  const { t } = useLanguage();

  return (
    <section id="beranda" className="relative pt-6 pb-20 md:pb-28 overflow-hidden">
      {/* Background with decorative travel backdrop */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80"
          alt="Indonesian Tropical Beach"
          className="w-full h-full object-cover object-center filter brightness-[0.38] contrast-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-sky-950/70 via-slate-900/60 to-slate-900/90" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-20">
        {/* Hero Top Tag */}
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 text-sky-200 px-4 py-2 rounded-full text-xs sm:text-sm font-medium mb-6">
          <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
          <span>{t('heroBadge')}</span>
          <span className="bg-emerald-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full ml-1">
            {readyScheduleCount || 8}+ {t('heroReadyBadge')}
          </span>
        </div>

        {/* Hero Headlines */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-tight max-w-4xl drop-shadow-md">
          {t('heroTitleLine1')} <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-cyan-200 to-amber-300">
            {t('heroTitleLine2')}
          </span>
        </h1>

        <p className="mt-5 text-base sm:text-xl text-slate-200 max-w-2xl font-normal leading-relaxed drop-shadow">
          {t('heroSubtitle')}
        </p>

        {/* Search & Filter Bar (Ref: open-trip.id search widget) */}
        <div className="mt-10 bg-white/95 backdrop-blur-md p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            {/* Search Input */}
            <div className="space-y-1.5 md:col-span-1.5">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-sky-600" /> {t('searchDestinationLabel')}
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder={t('searchDestinationPlaceholder')}
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition"
                />
              </div>
            </div>

            {/* Month Filter */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-sky-600" /> {t('departureTimeLabel')}
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition"
              >
                <option value="">{t('allMonths')}</option>
                <option value="current">{t('thisMonth')}</option>
                <option value="next">{t('nextMonth')}</option>
              </select>
            </div>

            {/* Max Price Filter */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-sky-600" /> {t('priceRangeLabel')}
              </label>
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition"
              >
                <option value="">{t('allPrices')}</option>
                <option value="500000">{t('under500k')}</option>
                <option value="1500000">{t('under15m')}</option>
                <option value="3000000">{t('under3m')}</option>
              </select>
            </div>

            {/* Search Trigger Button */}
            <div className="pt-2 md:pt-5">
              <button
                type="button"
                onClick={onSearchSubmit}
                className="w-full bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-sky-600/30 hover:shadow-sky-600/50 transition-all flex items-center justify-center gap-2 transform active:scale-95"
              >
                <Search className="w-4 h-4" />
                <span>{t('exploreTripsBtn')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Highlights Stats */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 text-white">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-black">{t('statGuaranteed')}</p>
              <p className="text-xs text-slate-300">{t('statGuaranteedSub')}</p>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-black">{t('statLicensed')}</p>
              <p className="text-xs text-slate-300">{t('statLicensedSub')}</p>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-black">{t('statTravelers')}</p>
              <p className="text-xs text-slate-300">{t('statTravelersSub')}</p>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-black">{t('statRealtime')}</p>
              <p className="text-xs text-slate-300">{t('statRealtimeSub')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
