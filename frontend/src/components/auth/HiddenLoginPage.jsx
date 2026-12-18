import React, { useState } from 'react';
import { Compass, Lock, User, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import { apiFetch, setAuthSession } from '../../services/api';
import { useLanguage, LanguageSwitcher } from '../../context/LanguageContext';

export default function HiddenLoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { t } = useLanguage();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setErrorMsg(t('loginErrorRequired'));
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });

      if (res.success && res.data?.token) {
        setAuthSession(res.data.token, res.data.user);
        if (onLoginSuccess) {
          onLoginSuccess(res.data.user);
        }
      } else {
        setErrorMsg(res.message || 'Access denied.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Connection failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (u, p) => {
    setUsername(u);
    setPassword(p);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 flex flex-col justify-center items-center p-4 sm:p-6 select-none relative">
      {/* Top Right Language Switcher */}
      <div className="absolute top-6 right-6 z-20">
        <LanguageSwitcher dark />
      </div>

      {/* Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500 to-cyan-400 items-center justify-center text-white shadow-xl shadow-sky-500/20 mb-4">
            <Compass className="w-8 h-8 animate-[spin_16s_linear_infinite]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {t('loginPortalTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t('loginPortalSubtitle')}
          </p>
        </div>

        {/* Card Form */}
        <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
          {errorMsg && (
            <div className="mb-5 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3.5 flex items-start gap-2.5 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                {t('loginUsernameLabel')}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder={t('loginUsernamePlaceholder')}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-950/70 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">
                {t('loginPasswordLabel')}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('loginPasswordPlaceholder')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950/70 border border-slate-700/80 rounded-xl pl-10 pr-11 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-white transition"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-sky-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95"
              >
                {loading ? (
                  <span>{t('loginVerifyingBtn')}</span>
                ) : (
                  <>
                    <span>{t('loginSubmitBtn')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Login Demonstration Helper */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
              {t('loginRoleDemoTitle')}
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickFill('admin', 'admin123')}
                className="bg-slate-800/80 hover:bg-slate-800 text-sky-300 p-2 rounded-lg border border-slate-700 text-left transition"
              >
                <span className="font-bold block text-white">Master Admin</span>
                admin / admin123
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('operasional', 'op123')}
                className="bg-slate-800/80 hover:bg-slate-800 text-emerald-300 p-2 rounded-lg border border-slate-700 text-left transition"
              >
                <span className="font-bold block text-white">Operasional</span>
                operasional / op123
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('kasir_dian', 'kasir123')}
                className="bg-slate-800/80 hover:bg-slate-800 text-amber-300 p-2 rounded-lg border border-slate-700 text-left transition"
              >
                <span className="font-bold block text-white">Kasir</span>
                kasir_dian / kasir123
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('emel', 'pemandu123')}
                className="bg-slate-800/80 hover:bg-slate-800 text-cyan-300 p-2 rounded-lg border border-slate-700 text-left transition"
              >
                <span className="font-bold block text-white">Pemandu (Emel)</span>
                emel / pemandu123
              </button>
            </div>
            <p className="text-[10px] text-slate-500 text-center mt-2">
              {t('loginDemoNote')}
            </p>
          </div>
        </div>

        {/* Security watermark */}
        <div className="text-center mt-6 text-xs text-slate-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>{t('loginSecurityNotice')}</span>
        </div>
      </div>
    </div>
  );
}
