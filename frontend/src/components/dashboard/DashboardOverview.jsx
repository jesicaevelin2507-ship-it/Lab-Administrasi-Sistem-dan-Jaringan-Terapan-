import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Calendar,
  Users,
  Search,
  AlertCircle
} from 'lucide-react';
import { apiFetch, formatRupiah, formatDate } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export default function DashboardOverview({ user, onNavigateToTab, onViewInvoice }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const { t, lang } = useLanguage();

  // Time filter states
  const [quickFilter, setQuickFilter] = useState('all'); // all, this_week, last_week, this_month
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Handle Quick Filter calculation
  const applyQuickFilter = (type) => {
    setQuickFilter(type);
    const now = new Date();

    if (type === 'all') {
      setStartDate('');
      setEndDate('');
      return;
    }

    if (type === 'this_week') {
      const currentDay = now.getDay();
      const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
      const monday = new Date(now);
      monday.setDate(now.getDate() + diffToMonday);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);

      setStartDate(monday.toISOString().slice(0, 10));
      setEndDate(sunday.toISOString().slice(0, 10));
      return;
    }

    if (type === 'last_week') {
      const currentDay = now.getDay();
      const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
      const monday = new Date(now);
      monday.setDate(now.getDate() + diffToMonday - 7);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);

      setStartDate(monday.toISOString().slice(0, 10));
      setEndDate(sunday.toISOString().slice(0, 10));
      return;
    }

    if (type === 'this_month') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      setStartDate(firstDay.toISOString().slice(0, 10));
      setEndDate(lastDay.toISOString().slice(0, 10));
      return;
    }
  };

  const fetchStats = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const res = await apiFetch(`/dashboard/stats?${params.toString()}`);
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load stats summary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [startDate, endDate]);

  // Filter recent bookings in memory for real-time search
  const filteredRecentBookings = (stats?.recentBookings || []).filter((b) => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.toLowerCase();
    const code = b.booking_code?.toLowerCase() || '';
    const cust = b.customer?.customer_name?.toLowerCase() || '';
    const pkg = b.package?.package_name?.toLowerCase() || '';
    return code.includes(term) || cust.includes(term) || pkg.includes(term);
  });

  return (
    <div className="space-y-6">
      {/* Page Title & Filter Bar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="text-[11px] font-bold text-sky-600 uppercase tracking-widest bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200">
            {t('overviewBadge')}
          </span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            {t('overviewTitle')}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('overviewSubtitle')}
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Quick Filters */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => applyQuickFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition ${
                quickFilter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'hover:text-slate-900'
              }`}
            >
              {t('filterAll')}
            </button>
            <button
              type="button"
              onClick={() => applyQuickFilter('this_week')}
              className={`px-3 py-1.5 rounded-lg transition ${
                quickFilter === 'this_week' ? 'bg-white text-slate-900 shadow-sm' : 'hover:text-slate-900'
              }`}
            >
              {t('filterThisWeek')}
            </button>
            <button
              type="button"
              onClick={() => applyQuickFilter('last_week')}
              className={`px-3 py-1.5 rounded-lg transition ${
                quickFilter === 'last_week' ? 'bg-white text-slate-900 shadow-sm' : 'hover:text-slate-900'
              }`}
            >
              {t('filterLastWeek')}
            </button>
            <button
              type="button"
              onClick={() => applyQuickFilter('this_month')}
              className={`px-3 py-1.5 rounded-lg transition ${
                quickFilter === 'this_month' ? 'bg-white text-slate-900 shadow-sm' : 'hover:text-slate-900'
              }`}
            >
              {t('filterThisMonth')}
            </button>
          </div>

          {/* Custom Date Range Pickers */}
          <div className="flex items-center gap-2 text-xs">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setQuickFilter('custom');
                setStartDate(e.target.value);
              }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <span className="text-slate-400 font-bold">-</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setQuickFilter('custom');
                setEndDate(e.target.value);
              }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Bookings */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('cardTotalBookings')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-4">
            {stats?.totalBookings || 0}
          </p>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2">
            <span>{t('cardActiveBookings')}</span>
            <button
              onClick={() => onNavigateToTab('bookings')}
              className="text-sky-600 font-semibold hover:underline flex items-center gap-0.5"
            >
              {t('viewDetails')} &rarr;
            </button>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('cardRevenue')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-4 truncate">
            {formatRupiah(stats?.totalRevenue || 0, lang)}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            {t('cardRevenueSub')}
          </p>
        </div>

        {/* Saldo Kas Bersih (Ledger) */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('cardNetCash')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className={`text-2xl font-black mt-4 truncate ${
            (stats?.saldoBersih || 0) >= 0 ? 'text-slate-900' : 'text-rose-600'
          }`}>
            {formatRupiah(stats?.saldoBersih || 0, lang)}
          </p>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
            <span className="text-emerald-600 font-semibold">+{formatRupiah(stats?.totalIncome || 0, lang)}</span>
            <span className="text-rose-500 font-semibold">-{formatRupiah(stats?.totalExpense || 0, lang)}</span>
          </div>
        </div>

        {/* Ready Schedules & Customers */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {t('cardReadySchedules')}
            </span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-indigo-700 mt-4">
            {stats?.totalReadySchedules || 0}
          </p>
          <div className="flex items-center justify-between text-xs text-slate-500 mt-2">
            <span>{stats?.totalCustomers || 0} {t('cardRegisteredCustomers')}</span>
            <button
              onClick={() => onNavigateToTab('schedules')}
              className="text-indigo-600 font-semibold hover:underline flex items-center gap-0.5"
            >
              {t('viewDetails')} &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Main Section: Real-time Search & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings Table (Col Span 2) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t('recentBookingsTitle')}
                </h3>
                <p className="text-xs text-slate-500">
                  {t('recentBookingsSubtitle')}
                </p>
              </div>

              {/* Real-time search bar */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder={t('searchSchedulePlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider font-bold">
                    <th className="pb-3 px-3">{t('thCodeDate')}</th>
                    <th className="pb-3 px-3">{t('thCustomerPackage')}</th>
                    <th className="pb-3 px-3 text-right">{t('thTotalCost')}</th>
                    <th className="pb-3 px-3 text-center">{t('thPaymentStatus')}</th>
                    <th className="pb-3 px-3 text-center">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRecentBookings.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-400">
                        {t('noBookingsFound')}
                      </td>
                    </tr>
                  ) : (
                    filteredRecentBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="font-bold text-slate-800 block">
                            {b.booking_code}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {formatDate(b.booking_date, lang)}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-semibold text-slate-800 block">
                            {b.customer?.customer_name}
                          </span>
                          <span className="text-slate-500 line-clamp-1">
                            {b.package?.package_name} ({b.participant_count} pax)
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <span className="font-bold text-slate-900 block">
                            {formatRupiah(b.total_cost, lang)}
                          </span>
                          {parseFloat(b.additional_cost) > 0 && (
                            <span className="text-[10px] text-amber-600 block">
                              {t('additionalFieldCostBadge')} {formatRupiah(b.additional_cost, lang)}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              b.payment_status === 'LUNAS'
                                ? 'bg-emerald-100 text-emerald-800'
                                : b.payment_status === 'DP'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {b.payment_status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onViewInvoice && onViewInvoice(b)}
                            className="bg-slate-100 hover:bg-sky-50 text-sky-700 hover:text-sky-800 font-bold px-2.5 py-1 rounded-lg border border-slate-200 transition"
                          >
                            {t('invoiceBtn')}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400">
              {t('showingRecent')} ({filteredRecentBookings.length})
            </span>
            <button
              onClick={() => onNavigateToTab('bookings')}
              className="text-sky-600 font-bold hover:underline"
            >
              {t('viewAllBookings')} &rarr;
            </button>
          </div>
        </div>

        {/* Upcoming Ready Schedules Widget (Col Span 1) */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">
                {t('upcomingSchedulesTitle')}
              </h3>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                READY
              </span>
            </div>

            <div className="space-y-3">
              {(stats?.upcomingSchedules || []).slice(0, 5).map((s) => {
                const rem = Math.max(0, s.quota - s.booked_quota);
                return (
                  <div
                    key={s.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-800 line-clamp-1">
                        {s.package?.package_name}
                      </p>
                      <div className="flex items-center gap-2 text-slate-500 text-[11px] mt-0.5">
                        <Calendar className="w-3 h-3 text-sky-600" />
                        <span>{formatDate(s.schedule_date, lang)}</span>
                        <span>•</span>
                        <span>{s.start_time?.slice(0, 5)} WIB</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 text-[10px]">
                        {rem} {t('seatsLeft')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onNavigateToTab('schedules')}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold py-2.5 rounded-xl transition"
            >
              {t('openScheduleManager')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
