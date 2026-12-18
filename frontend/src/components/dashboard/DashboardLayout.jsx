import React, { useState } from 'react';
import {
  Compass,
  LayoutDashboard,
  Package,
  Calendar,
  Users2,
  UserCheck,
  ShoppingBag,
  DollarSign,
  Shield,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { hasUserPermission, clearAuthSession } from '../../services/api';
import { useLanguage, LanguageSwitcher } from '../../context/LanguageContext';

export default function DashboardLayout({
  user,
  activeTab,
  setActiveTab,
  onLogout,
  onViewPublicSite,
  children
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useLanguage();

  // Check RBAC permissions for menu visibility
  const canViewPackages = hasUserPermission(user, 'packages', 'view');
  const canViewSchedules = hasUserPermission(user, 'schedules', 'view');
  const canViewGuides = hasUserPermission(user, 'guides', 'view');
  const canViewCustomers = hasUserPermission(user, 'customers', 'view');
  const canViewBookings = hasUserPermission(user, 'bookings', 'view');
  const canViewCashFlows = hasUserPermission(user, 'cash_flows', 'view');
  const canViewUsersRoles = hasUserPermission(user, 'users_roles', 'view');
  const isMasterAdmin = user?.role?.name === 'MASTER_ADMIN' || user?.role?.name === 'Master Admin';

  const menuItems = [
    {
      id: 'overview',
      label: t('menuOverview'),
      icon: <LayoutDashboard className="w-4 h-4" />,
      allowed: true
    },
    {
      id: 'packages',
      label: t('menuPackages'),
      icon: <Package className="w-4 h-4" />,
      allowed: canViewPackages
    },
    {
      id: 'schedules',
      label: t('menuSchedules'),
      icon: <Calendar className="w-4 h-4" />,
      allowed: canViewSchedules
    },
    {
      id: 'guides',
      label: t('menuGuides'),
      icon: <Users2 className="w-4 h-4" />,
      allowed: canViewGuides
    },
    {
      id: 'customers',
      label: t('menuCustomers'),
      icon: <UserCheck className="w-4 h-4" />,
      allowed: canViewCustomers
    },
    {
      id: 'bookings',
      label: t('menuBookings'),
      icon: <ShoppingBag className="w-4 h-4" />,
      allowed: canViewBookings
    },
    {
      id: 'cash_flows',
      label: t('menuCashFlow'),
      icon: <DollarSign className="w-4 h-4" />,
      allowed: canViewCashFlows,
      restrictedBadge: true
    },
    {
      id: 'roles_users',
      label: t('menuRolesUsers'),
      icon: <Shield className="w-4 h-4" />,
      allowed: canViewUsersRoles || isMasterAdmin,
      restrictedBadge: true
    },
    {
      id: 'settings',
      label: t('menuSettings'),
      icon: <Settings className="w-4 h-4" />,
      allowed: isMasterAdmin || canViewPackages
    }
  ];

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row font-sans">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-white">
            <Compass className="w-5 h-5" />
          </div>
          <span className="font-black text-lg tracking-tight">{t('backofficeTitle')}</span>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher dark />
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-300 flex flex-col justify-between transition-transform duration-300 md:static md:translate-x-0 ${sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
          }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-cyan-400 flex items-center justify-center text-white shadow-md">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-black text-white tracking-tight">{t('appName')}</span>
                <span className="block text-[10px] font-bold text-sky-400 uppercase tracking-widest">
                  {t('backofficeSystem')}
                </span>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Current Logged-in User Profile Pill */}
          <div className="p-4 mx-3 my-3 bg-slate-800/80 rounded-2xl border border-slate-700/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-sky-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shrink-0">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : 'DK'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-white truncate">{user?.name || 'Staff'}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] font-semibold text-sky-300 uppercase tracking-wider truncate">
                    {user?.role?.name || 'Custom Role'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="px-3 py-2 space-y-1 overflow-y-auto max-h-[calc(100vh-280px)]">
            <p className="px-3 pt-2 pb-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              {t('integratedModules')}
            </p>
            {menuItems.map((item) => {
              if (!item.allowed) return null;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${isActive
                      ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  {item.restrictedBadge && !isActive && (
                    <span className="text-[9px] bg-slate-800 text-amber-300 font-bold px-1.5 py-0.5 rounded border border-slate-700">
                      {t('rbacBadge')}
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-sky-200" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          {/* Button to view public catalog */}
          <button
            type="button"
            onClick={onViewPublicSite}
            className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold py-2.5 px-3 rounded-xl transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{t('viewPublicCatalog')}</span>
          </button>

          {/* Logout button */}
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 bg-rose-600/10 hover:bg-rose-600/20 text-rose-300 hover:text-rose-200 text-xs font-semibold py-2.5 px-3 rounded-xl border border-rose-500/20 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t('logoutSystem')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-x-hidden min-h-screen">
        {/* Top Navbar */}
        <header className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight capitalize">
              {menuItems.find((m) => m.id === activeTab)?.label || 'Dashboard'}
            </h1>
            <span className="hidden sm:inline-block text-[11px] font-bold bg-sky-50 text-sky-800 px-2.5 py-1 rounded-full border border-sky-200">
              {t('roleLabel')} {user?.role?.name || 'Staff'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            {/* Language Switcher in Backoffice */}
            <LanguageSwitcher />

            <div className="text-right hidden sm:block">
              <p className="font-bold text-slate-800">{user?.name}</p>
              <p className="text-slate-400 text-[11px]">@{user?.username}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-sky-600 text-white font-bold flex items-center justify-center text-xs shadow-sm">
              {user?.name ? user.name.slice(0, 2).toUpperCase() : 'DK'}
            </div>
          </div>
        </header>

        {/* Dynamic Child Page */}
        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
