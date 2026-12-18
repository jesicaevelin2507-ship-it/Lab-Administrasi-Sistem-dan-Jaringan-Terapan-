import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);
  const { t, lang } = useLanguage();

  const faqsEn = [
    {
      q: 'What is a Daloka Travel Open Trip?',
      a: 'An open trip is a shared group travel concept where you can join fellow travelers in an organized group tour. It is extremely popular for solo travelers, couples, and small groups because costs are shared and significantly lower, without sacrificing comfort or service quality.'
    },
    {
      q: 'Will the trip definitely depart if I register alone (1 person)?',
      a: 'Absolutely yes! As long as the date is marked as READY on the Daloka website, the departure is guaranteed to run according to the published schedule.'
    },
    {
      q: 'How does the booking and payment process work?',
      a: 'Simply choose your preferred package and ready date, then click "Book via WhatsApp". Your message will be formatted automatically with the package details, and our admin will promptly provide down payment (DP) instructions and your official booking code.'
    },
    {
      q: 'Can I pay a down payment first and settle the balance later?',
      a: 'Yes! We provide flexible down payment options (typically 30% - 50%), and the remaining balance can be settled via Bank Transfer, QRIS, or cash/debit when meeting our team at the meetup point.'
    },
    {
      q: 'What happens in case of bad weather or force majeure?',
      a: 'Passenger safety is always our paramount priority. If extreme weather arises and authorities restrict access (e.g., Komodo National Park or Mount Bromo), reschedule options or refunds will be transparently coordinated.'
    }
  ];

  const faqsId = [
    {
      q: 'Apa itu Open Trip Daloka Travel?',
      a: 'Open trip adalah sistem wisata gabungan di mana Anda dapat bergabung dengan traveler lain dalam satu rombongan trip terpadu. Sangat ramah untuk solo traveler maupun kelompok kecil karena biaya jadi jauh lebih hemat tanpa mengurangi kualitas kenyamanan dan fasilitas.'
    },
    {
      q: 'Apakah jika saya mendaftar 1 orang saja trip tetap berangkat?',
      a: 'Tentu saja! Selama tanggal jadwal berstatus READY di website Daloka, trip dipastikan berangkat sesuai jadwal yang tercantum.'
    },
    {
      q: 'Bagaimana cara pemesanan dan pembayarannya?',
      a: 'Cukup pilih paket dan jadwal ready yang Anda inginkan, lalu klik tombol "Book via WhatsApp". Pesan Anda akan langsung terformat otomatis dan admin kami akan memberikan instruksi pembayaran DP serta kode booking resmi.'
    },
    {
      q: 'Apakah bisa melakukan pelunasan di lokasi atau via transfer?',
      a: 'Bisa! Kami menyediakan opsi pembayaran uang muka (DP) ringan mulai 30% - 50%, dan pelunasan dapat dilakukan via Transfer Bank, QRIS, maupun pembayaran tunai/debit saat bertemu tim kami di meeting point.'
    },
    {
      q: 'Bagaimana jika cuaca buruk atau ada kendala alam?',
      a: 'Keselamatan wisatawan adalah prioritas utama kami. Apabila terjadi kendala cuaca ekstrem berdasarkan arahan resmi otoritas taman nasional (misal TN Komodo / TN Bromo), opsi penyesuaian jadwal atau refund sesuai regulasi akan dikoordinasikan secara transparan.'
    }
  ];

  const faqs = lang === 'en' ? faqsEn : faqsId;

  return (
    <section id="faq" className="py-20 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="text-xs font-bold text-sky-600 uppercase tracking-widest bg-sky-100/70 px-3.5 py-1.5 rounded-full border border-sky-200">
            {t('faqBadge')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-3">
            {t('faqTitle')}
          </h2>
          <p className="mt-3 text-slate-600 text-base">
            {t('faqSubtitle')}
          </p>
        </div>

        <div className="space-y-3.5">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-slate-900 hover:text-sky-600 transition"
                >
                  <span className="text-sm sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-sky-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
