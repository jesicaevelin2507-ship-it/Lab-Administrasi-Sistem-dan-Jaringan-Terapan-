import React, { useState, useEffect } from 'react';
import { apiFetch, getStoredToken, getStoredUser, clearAuthSession } from './services/api';
import { LanguageProvider, useLanguage } from './context/LanguageContext';

// Public Components
import PublicNavbar from './components/public/PublicNavbar';
import HeroSection from './components/public/HeroSection';
import ReadySchedulesSection from './components/public/ReadySchedulesSection';
import PackagesCatalogSection from './components/public/PackagesCatalogSection';
import PackageDetailModal from './components/public/PackageDetailModal';
import WhyChooseUsSection from './components/public/WhyChooseUsSection';
import TestimonialsSection from './components/public/TestimonialsSection';
import FaqSection from './components/public/FaqSection';
import PublicFooter from './components/public/PublicFooter';

// Hidden Login Component
import HiddenLoginPage from './components/auth/HiddenLoginPage';

// Dashboard Components
import DashboardLayout from './components/dashboard/DashboardLayout';
import DashboardOverview from './components/dashboard/DashboardOverview';
import PackagesModule from './components/dashboard/PackagesModule';
import SchedulesModule from './components/dashboard/SchedulesModule';
import GuidesModule from './components/dashboard/GuidesModule';
import CustomersModule from './components/dashboard/CustomersModule';
import BookingsModule from './components/dashboard/BookingsModule';
import CashFlowModule from './components/dashboard/CashFlowModule';
import RolesUsersModule from './components/dashboard/RolesUsersModule';
import SettingsModule from './components/dashboard/SettingsModule';
import InvoiceModal from './components/dashboard/InvoiceModal';

function AppContent() {
  // Routing mode: 'public' | 'login' (/gerbang-operasional) | 'dashboard'
  const [currentRoute, setCurrentRoute] = useState('public');
  const [currentUser, setCurrentUser] = useState(null);

  // Public Catalog Data
  const [packages, setPackages] = useState([]);
  const [readySchedules, setReadySchedules] = useState([]);
  const [settings, setSettings] = useState(null);
  const [selectedPackageForDetail, setSelectedPackageForDetail] = useState(null);

  // Public Filter States
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  // Dashboard state
  const [dashboardTab, setDashboardTab] = useState('overview');
  const [activeInvoiceBooking, setActiveInvoiceBooking] = useState(null);

  const { lang } = useLanguage();

  // Sync URL route on mount and popstate
  const syncRouteWithLocation = () => {
    const path = window.location.pathname.toLowerCase();
    const token = getStoredToken();
    const user = getStoredUser();

    if (path === '/gerbang-operasional') {
      if (token && user) {
        setCurrentUser(user);
        setCurrentRoute('dashboard');
        window.history.replaceState({}, '', '/dashboard');
      } else {
        setCurrentRoute('login');
      }
    } else if (path === '/dashboard') {
      if (token && user) {
        setCurrentUser(user);
        setCurrentRoute('dashboard');
      } else {
        setCurrentRoute('login');
        window.history.replaceState({}, '', '/gerbang-operasional');
      }
    } else {
      setCurrentRoute('public');
    }
  };

  useEffect(() => {
    syncRouteWithLocation();
    window.addEventListener('popstate', syncRouteWithLocation);
    return () => window.removeEventListener('popstate', syncRouteWithLocation);
  }, []);

  // Fetch public data on load
  const fetchPublicData = async () => {
    try {
      const [pkgRes, schedRes, setRes] = await Promise.all([
        apiFetch('/public/packages'),
        apiFetch('/public/ready-schedules'),
        apiFetch('/public/settings')
      ]);

      if (pkgRes.success) setPackages(pkgRes.data);
      if (schedRes.success) setReadySchedules(schedRes.data);
      if (setRes.success) setSettings(setRes.data);
    } catch (err) {
      console.error('Error fetching public catalog:', err);
    }
  };

  useEffect(() => {
    fetchPublicData();
  }, []);

  // Handle Login Success
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setCurrentRoute('dashboard');
    window.history.pushState({}, '', '/dashboard');
  };

  // Handle Logout
  const handleLogout = () => {
    clearAuthSession();
    setCurrentUser(null);
    setCurrentRoute('public');
    window.history.pushState({}, '', '/');
  };

  // Navigate to public view
  const handleViewPublicSite = () => {
    setCurrentRoute('public');
    window.history.pushState({}, '', '/');
  };

  // Filter public packages based on hero search inputs
  const filteredPackages = packages.filter((pkg) => {
    if (searchKeyword.trim()) {
      const term = searchKeyword.toLowerCase();
      const matchName = pkg.package_name?.toLowerCase().includes(term);
      const matchVisit = pkg.visit_list?.toLowerCase().includes(term);
      if (!matchName && !matchVisit) return false;
    }

    if (maxPrice) {
      const p = parseFloat(pkg.price) || 0;
      if (p > parseFloat(maxPrice)) return false;
    }

    if (selectedMonth) {
      const now = new Date();
      const targetMonth = selectedMonth === 'current' ? now.getMonth() : (now.getMonth() + 1) % 12;
      const hasMatchingSchedule = (pkg.schedules || []).some((s) => {
        const schedMonth = new Date(s.schedule_date).getMonth();
        return schedMonth === targetMonth;
      });
      if (!hasMatchingSchedule && (pkg.schedules || []).length > 0) return false;
    }

    return true;
  });

  // ==========================================
  // ROUTE 1: HIDDEN LOGIN (/gerbang-operasional)
  // ==========================================
  if (currentRoute === 'login') {
    return <HiddenLoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  // ==========================================
  // ROUTE 2: BACKOFFICE DASHBOARD
  // ==========================================
  if (currentRoute === 'dashboard') {
    return (
      <DashboardLayout
        user={currentUser}
        activeTab={dashboardTab}
        setActiveTab={setDashboardTab}
        onLogout={handleLogout}
        onViewPublicSite={handleViewPublicSite}
      >
        {dashboardTab === 'overview' && (
          <DashboardOverview
            user={currentUser}
            onNavigateToTab={(tab) => setDashboardTab(tab)}
            onViewInvoice={(b) => setActiveInvoiceBooking(b)}
          />
        )}
        {dashboardTab === 'packages' && <PackagesModule user={currentUser} />}
        {dashboardTab === 'schedules' && <SchedulesModule user={currentUser} />}
        {dashboardTab === 'guides' && <GuidesModule user={currentUser} />}
        {dashboardTab === 'customers' && (
          <CustomersModule
            user={currentUser}
            onViewInvoice={(b) => setActiveInvoiceBooking(b)}
          />
        )}
        {dashboardTab === 'bookings' && (
          <BookingsModule
            user={currentUser}
            onViewInvoice={(b) => setActiveInvoiceBooking(b)}
          />
        )}
        {dashboardTab === 'cash_flows' && <CashFlowModule user={currentUser} />}
        {dashboardTab === 'roles_users' && <RolesUsersModule user={currentUser} />}
        {dashboardTab === 'settings' && (
          <SettingsModule
            user={currentUser}
            onSettingsUpdated={(newSet) => setSettings(newSet)}
          />
        )}

        {/* Global Invoice Modal */}
        {activeInvoiceBooking && (
          <InvoiceModal
            booking={activeInvoiceBooking}
            settings={settings}
            onClose={() => setActiveInvoiceBooking(null)}
          />
        )}
      </DashboardLayout>
    );
  }

  // ==========================================
  // ROUTE 3: PUBLIC CMS TRAVEL SITE (Ref: open-trip.id)
  // ==========================================
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Public Navbar (strictly NO login button) */}
      <PublicNavbar
        settings={settings}
        onNavigateToSection={(id) => {
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection
          searchKeyword={searchKeyword}
          setSearchKeyword={setSearchKeyword}
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
          maxPrice={maxPrice}
          setMaxPrice={setMaxPrice}
          onSearchSubmit={() => {
            const el = document.getElementById('katalog-paket');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          readyScheduleCount={readySchedules.length}
        />

        {/* Section: Semua Jadwal Ready (Keberangkatan Terdekat) */}
        <ReadySchedulesSection
          schedules={readySchedules}
          settings={settings}
          onSelectPackage={(pkg) => setSelectedPackageForDetail(pkg)}
        />

        {/* Section: Katalog Paket Wisata Populer */}
        <PackagesCatalogSection
          packages={filteredPackages}
          settings={settings}
          onOpenDetailModal={(pkg) => setSelectedPackageForDetail(pkg)}
        />

        {/* Section: Mengapa Memilih Daloka */}
        <WhyChooseUsSection />

        {/* Section: Testimoni Wisatawan */}
        <TestimonialsSection />

        {/* Section: FAQ */}
        <FaqSection />
      </main>

      {/* Public Footer (strictly NO login link) */}
      <PublicFooter settings={settings} />

      {/* Detail Package & Itinerary Modal */}
      {selectedPackageForDetail && (
        <PackageDetailModal
          pkg={selectedPackageForDetail}
          settings={settings}
          onClose={() => setSelectedPackageForDetail(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
