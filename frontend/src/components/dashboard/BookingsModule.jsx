import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  Trash2,
  Users2
} from 'lucide-react';
import { apiFetch, formatDate, formatRupiah, hasUserPermission } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export default function BookingsModule({ user, onViewInvoice }) {
  const [bookings, setBookings] = useState([]);
  const [packages, setPackages] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [guides, setGuides] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { t, lang } = useLanguage();

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [fieldCostModalOpen, setFieldCostModalOpen] = useState(false);
  const [selectedBookingForCost, setSelectedBookingForCost] = useState(null);

  // New Booking Form
  const [newBookingData, setNewBookingData] = useState({
    customer_id: '',
    customer_name: '',
    whatsapp_number: '',
    package_id: '',
    schedule_id: '',
    guide_id: '',
    participant_count: 1,
    dp_amount: 0,
    payment_method: 'Transfer Bank',
    booking_status: 'CONFIRMED',
    additional_cost: 0,
    additional_cost_note: ''
  });

  // Biaya Tambahan Lapangan Form
  const [fieldCostData, setFieldCostData] = useState({
    additional_cost: 0,
    additional_cost_note: ''
  });

  const canAdd = hasUserPermission(user, 'bookings', 'add');
  const canEdit = hasUserPermission(user, 'bookings', 'edit');
  const canDelete = hasUserPermission(user, 'bookings', 'delete');

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);
      if (paymentFilter) params.append('paymentStatus', paymentFilter);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const [bookRes, pkgRes, schedRes, guideRes, custRes] = await Promise.all([
        apiFetch(`/bookings?${params.toString()}`),
        apiFetch('/packages'),
        apiFetch('/schedules?status=READY'),
        apiFetch('/guides'),
        apiFetch('/customers')
      ]);

      if (bookRes.success) setBookings(bookRes.data);
      if (pkgRes.success) setPackages(pkgRes.data);
      if (schedRes.success) setSchedules(schedRes.data);
      if (guideRes.success) setGuides(guideRes.data);
      if (custRes.success) setCustomers(custRes.data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, statusFilter, paymentFilter, startDate, endDate]);

  // Open Create Booking Modal
  const openCreateModal = () => {
    const defaultPkg = packages[0];
    const availableSched = schedules.find((s) => s.package_id === defaultPkg?.id) || schedules[0];

    setNewBookingData({
      customer_id: '',
      customer_name: '',
      whatsapp_number: '',
      package_id: defaultPkg?.id || '',
      schedule_id: availableSched?.id || '',
      guide_id: guides[0]?.id || '',
      participant_count: 1,
      dp_amount: 0,
      payment_method: 'Transfer Bank',
      booking_status: 'CONFIRMED',
      additional_cost: 0,
      additional_cost_note: ''
    });
    setCreateModalOpen(true);
    setErrorMsg('');
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!newBookingData.customer_name || !newBookingData.whatsapp_number) {
      setErrorMsg('Customer name and WhatsApp are required.');
      return;
    }
    if (!newBookingData.package_id || !newBookingData.schedule_id) {
      setErrorMsg('Please select package and ready schedule.');
      return;
    }

    try {
      const res = await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify(newBookingData)
      });
      if (res.success) {
        setSuccessMsg(`Booking ${res.data.booking_code} created successfully.`);
        setCreateModalOpen(false);
        fetchData();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  // Open Field Cost Modal
  const openFieldCostModal = (booking) => {
    setSelectedBookingForCost(booking);
    setFieldCostData({
      additional_cost: booking.additional_cost || 0,
      additional_cost_note: booking.additional_cost_note || ''
    });
    setFieldCostModalOpen(true);
    setErrorMsg('');
  };

  const handleSaveFieldCost = async (e) => {
    e.preventDefault();
    if (!selectedBookingForCost) return;

    try {
      await apiFetch(`/bookings/${selectedBookingForCost.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          additional_cost: parseFloat(fieldCostData.additional_cost) || 0,
          additional_cost_note: fieldCostData.additional_cost_note
        })
      });
      setSuccessMsg('Additional field cost updated & accumulated to invoice.');
      setFieldCostModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  // Quick Status Updates
  const handleQuickStatusUpdate = async (bookingId, patchData) => {
    try {
      await apiFetch(`/bookings/${bookingId}`, {
        method: 'PUT',
        body: JSON.stringify(patchData)
      });
      setSuccessMsg('Booking status updated.');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteBooking = async (id, code) => {
    if (!window.confirm(`${t('confirmDeleteBooking')} "${code}"?`)) return;
    try {
      await apiFetch(`/bookings/${id}`, { method: 'DELETE' });
      setSuccessMsg(`Booking ${code} deleted.`);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              {t('bookingsModuleTitle')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('bookingsModuleSubtitle')}
            </p>
          </div>

          {canAdd && (
            <button
              type="button"
              onClick={openCreateModal}
              className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md shadow-sky-600/20 transition flex items-center gap-2 shrink-0 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>{t('inputNewBookingBtn')}</span>
            </button>
          )}
        </div>

        {/* Global Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder={t('searchSchedulePlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="">{t('allBookingStatuses')}</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="PENDING">PENDING</option>
            <option value="SELESAI">SELESAI</option>
            <option value="DIBATALKAN">DIBATALKAN</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="">{t('allPaymentStatuses')}</option>
            <option value="LUNAS">LUNAS (Paid)</option>
            <option value="DP">DP (Deposit)</option>
            <option value="BELUM_BAYAR">BELUM BAYAR (Unpaid)</option>
          </select>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <span className="text-slate-400 font-bold">-</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('');
              setPaymentFilter('');
              setStartDate('');
              setEndDate('');
            }}
            className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2 rounded-xl transition"
          >
            {t('reset')}
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-4 rounded-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-4 rounded-2xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Bookings Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <th className="py-4 px-5">{t('thCodeDate')}</th>
                <th className="py-4 px-5">{t('thCustomerName')}</th>
                <th className="py-4 px-5">{t('thLinkedPackage')}</th>
                <th className="py-4 px-5">{t('thGuideAssigned')}</th>
                <th className="py-4 px-5 text-right">{t('thCostBreakdown')}</th>
                <th className="py-4 px-5 text-center">{t('status')}</th>
                <th className="py-4 px-5 text-center">{t('thActionsFieldCost')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    {t('noBookingsFound')}
                  </td>
                </tr>
              ) : (
                bookings.map((b) => {
                  const remBalance = parseFloat(b.remaining_balance) || 0;
                  const addCost = parseFloat(b.additional_cost) || 0;

                  return (
                    <tr key={b.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span className="font-bold text-slate-900 block text-sm font-mono">
                          {b.booking_code}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatDate(b.booking_date, lang)}
                        </span>
                      </td>

                      <td className="py-4 px-5">
                        <span className="font-bold text-slate-800 block">
                          {b.customer?.customer_name}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          +{b.customer?.whatsapp_number}
                        </span>
                      </td>

                      <td className="py-4 px-5">
                        <span className="font-bold text-sky-800 block line-clamp-1">
                          {b.package?.package_name}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatDate(b.schedule?.schedule_date, lang)} ({b.participant_count} Pax)
                        </span>
                      </td>

                      <td className="py-4 px-5 whitespace-nowrap">
                        {b.guide ? (
                          <span className="font-semibold text-slate-800 flex items-center gap-1">
                            <Users2 className="w-3.5 h-3.5 text-sky-600" />
                            {b.guide.guide_name}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">{t('unassignedGuide')}</span>
                        )}
                      </td>

                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <span className="font-black text-slate-900 block text-sm">
                          {formatRupiah(b.total_cost, lang)}
                        </span>
                        {addCost > 0 && (
                          <span className="text-[10px] text-amber-700 block font-semibold">
                            {t('additionalFieldCostBadge')} {formatRupiah(addCost, lang)}
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400 block">
                          DP: {formatRupiah(b.dp_amount, lang)} | {t('remainingBalanceLabel')} {formatRupiah(remBalance, lang)}
                        </span>
                      </td>

                      <td className="py-4 px-5 text-center whitespace-nowrap">
                        <div className="space-y-1">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                              b.payment_status === 'LUNAS'
                                ? 'bg-emerald-100 text-emerald-800'
                                : b.payment_status === 'DP'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {b.payment_status}
                          </span>
                          <span
                            className={`block text-[10px] font-bold ${
                              b.booking_status === 'SELESAI'
                                ? 'text-indigo-600'
                                : b.booking_status === 'CONFIRMED'
                                ? 'text-emerald-600'
                                : b.booking_status === 'DIBATALKAN'
                                ? 'text-rose-500'
                                : 'text-slate-500'
                            }`}
                          >
                            {b.booking_status}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Invoice Button */}
                          <button
                            type="button"
                            onClick={() => onViewInvoice && onViewInvoice(b)}
                            className="bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold px-2.5 py-1 rounded-lg border border-sky-200 transition"
                            title={t('invoicePreviewTitle')}
                          >
                            {t('invoiceBtn')}
                          </button>

                          {/* Field Cost Button */}
                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => openFieldCostModal(b)}
                              className="bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold px-2.5 py-1 rounded-lg border border-amber-200 transition"
                              title={t('fieldCostBtn')}
                            >
                              {t('fieldCostBtn')}
                            </button>
                          )}

                          {/* Quick Mark LUNAS if not lunas */}
                          {canEdit && b.payment_status !== 'LUNAS' && (
                            <button
                              type="button"
                              onClick={() => handleQuickStatusUpdate(b.id, { payment_status: 'LUNAS' })}
                              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold px-2 py-1 rounded-lg border border-emerald-200 text-[10px]"
                              title={t('markPaidBtn')}
                            >
                              {t('markPaidBtn')}
                            </button>
                          )}

                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDeleteBooking(b.id, b.booking_code)}
                              className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                              title={t('delete')}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Input Booking Baru */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t('modalNewBookingTitle')}
                </h3>
                <p className="text-xs text-slate-500">
                  {t('modalNewBookingSubtitle')}
                </p>
              </div>
              <button onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBooking} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">{t('fieldCustomerName')}</label>
                  <input
                    type="text"
                    placeholder="e.g. Rian Anggara"
                    value={newBookingData.customer_name}
                    onChange={(e) => setNewBookingData({ ...newBookingData, customer_name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">{t('fieldWhatsAppNumber')}</label>
                  <input
                    type="text"
                    placeholder="e.g. 6281234567890"
                    value={newBookingData.whatsapp_number}
                    onChange={(e) => setNewBookingData({ ...newBookingData, whatsapp_number: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">{t('fieldSelectPackage')}</label>
                <select
                  value={newBookingData.package_id}
                  onChange={(e) => {
                    const pkgId = e.target.value;
                    const schedForPkg = schedules.find((s) => String(s.package_id) === String(pkgId));
                    setNewBookingData({
                      ...newBookingData,
                      package_id: pkgId,
                      schedule_id: schedForPkg ? schedForPkg.id : ''
                    });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  required
                >
                  <option value="">-- {t('fieldSelectPackage')} --</option>
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.package_name} ({formatRupiah(p.price, lang)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">{t('modalSelectSchedule')}</label>
                <select
                  value={newBookingData.schedule_id}
                  onChange={(e) => setNewBookingData({ ...newBookingData, schedule_id: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  required
                >
                  <option value="">-- {t('modalSelectSchedule')} --</option>
                  {schedules
                    .filter((s) => !newBookingData.package_id || String(s.package_id) === String(newBookingData.package_id))
                    .map((s) => {
                      const rem = Math.max(0, s.quota - s.booked_quota);
                      return (
                        <option key={s.id} value={s.id}>
                          {formatDate(s.schedule_date, lang)} ({s.start_time?.slice(0, 5)} WIB) - Sisa {rem} slot
                        </option>
                      );
                    })}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">{t('fieldParticipantCount')}</label>
                  <input
                    type="number"
                    min="1"
                    value={newBookingData.participant_count}
                    onChange={(e) => setNewBookingData({ ...newBookingData, participant_count: parseInt(e.target.value) || 1 })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                    required
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">{t('fieldAssignGuide')}</label>
                  <select
                    value={newBookingData.guide_id}
                    onChange={(e) => setNewBookingData({ ...newBookingData, guide_id: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="">-- {t('unassignedGuide')} --</option>
                    {guides.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.guide_name} ({g.status})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">{t('fieldDPAmount')}</label>
                  <input
                    type="number"
                    min="0"
                    value={newBookingData.dp_amount}
                    onChange={(e) => setNewBookingData({ ...newBookingData, dp_amount: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">{t('fieldPaymentMethod')}</label>
                  <select
                    value={newBookingData.payment_method}
                    onChange={(e) => setNewBookingData({ ...newBookingData, payment_method: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="Transfer Bank">Transfer Bank</option>
                    <option value="QRIS">QRIS</option>
                    <option value="Cash">Cash (Tunai)</option>
                    <option value="Kartu Debit">Kartu Debit</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-600 hover:bg-slate-100 transition"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold shadow-md shadow-sky-600/20 transition"
                >
                  {t('saveBookingBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Biaya Tambahan Lapangan */}
      {fieldCostModalOpen && selectedBookingForCost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {t('modalFieldCostTitle')}
                </h3>
                <p className="text-xs text-amber-700 font-medium mt-0.5">
                  Booking: {selectedBookingForCost.booking_code}
                </p>
              </div>
              <button onClick={() => setFieldCostModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFieldCost} className="space-y-4 mt-4 text-xs">
              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900">
                {t('fieldCostNotice')}
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {t('fieldCostAmountLabel')}
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 150000"
                  value={fieldCostData.additional_cost}
                  onChange={(e) => setFieldCostData({ ...fieldCostData, additional_cost: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  required
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {t('fieldCostNoteLabel')}
                </label>
                <textarea
                  rows="3"
                  placeholder="e.g. Additional warm jacket rental, local drone permits..."
                  value={fieldCostData.additional_cost_note}
                  onChange={(e) => setFieldCostData({ ...fieldCostData, additional_cost_note: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFieldCostModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-600 hover:bg-slate-100 transition"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold shadow-md shadow-amber-600/20 transition"
                >
                  {t('saveFieldCostBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
