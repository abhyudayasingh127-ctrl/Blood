import React, { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import { useBloodBank } from '../context/BloodBankContext';
import { verifyDemoCredentials } from '../utils/crypto';
import loginPanelImg from '../assets/images/login_blood_bank_panel_1798454700878.jpg';
import { BloodDropLogo } from './BloodDropLogo';

export function LoginScreen() {
  const { login } = useBloodBank();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }
    setSubmitting(true);
    try {
      const valid = await verifyDemoCredentials(username, password);
      if (!valid) {
        setError('Invalid username or password. Use demo credentials: admin / admin123.');
        setSubmitting(false);
        return;
      }
      login(username, remember);
    } catch {
      setError('Unable to verify credentials on this device.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemo = () => {
    setUsername('admin');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-[#F6F7F9] dark:bg-[#0B0E14]">
      {/* Desktop architectural medical panel */}
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative overflow-hidden bg-gradient-to-br from-[#5A0E0E] via-[#3B0A0A] to-[#0F172A]">
        {!imgFailed && (
          <img
            src={loginPanelImg}
            alt="Modern blood center laboratory reception desk"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#3B0A0A]/90 via-[#1E0A0A]/45 to-[#0F172A]/25" />
        <div className="relative z-10 flex flex-col justify-between p-10 xl:p-14 text-white w-full">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/95 shadow-sm">
              <BloodDropLogo size={28} />
            </div>
            <span className="text-lg font-semibold tracking-tight">Kabir Chaura Blood Bank</span>
          </div>

          <div className="max-w-lg">
            <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-balance">
              Reliable offline blood inventory, donors, and urgent requests.
            </h2>
            <p className="mt-4 text-sm xl:text-base text-red-100/90 leading-relaxed">
              Manage donor eligibility, track all eight blood groups, log donations with automatic
              stock updates, coordinate via WhatsApp, and export CSV or PDF reports.
            </p>
            <div className="mt-8 pt-6 border-t border-white/20 flex flex-wrap gap-x-8 gap-y-2 text-xs text-red-100/80">
              <span>Offline local database</span>
              <span>·</span>
              <span>Student / Demo project</span>
              <span>·</span>
              <span>Android Kotlin export included</span>
            </div>
          </div>
        </div>
      </div>

      {/* Login Form Column */}
      <div className="lg:col-span-7 xl:col-span-6 flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md animate-kc-fade-in">
          <div className="lg:hidden flex flex-col items-center text-center mb-8">
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#141820] border border-red-100 dark:border-red-950/60 shadow-sm mb-4">
              <BloodDropLogo size={46} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Kabir Chaura Blood Bank
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Blood Bank Management System
            </p>
          </div>

          <div className="bg-white dark:bg-[#141820] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Admin Login
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Sign in to manage donors, blood stock, and hospital requests.
              </p>
            </div>

            {error && (
              <div
                className="mb-5 flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-sm text-red-800 dark:text-red-300"
                role="alert"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full h-11 pl-10 pr-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600/25 focus:border-red-600 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-red-700 focus:ring-red-600"
                  />
                  Remember login
                </label>

                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="text-xs font-medium text-red-700 dark:text-red-400 hover:underline"
                >
                  Fill demo credentials
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 mt-2 rounded-xl bg-red-700 hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-700 disabled:opacity-60 text-sm font-semibold text-white transition-colors shadow-sm"
              >
                {submitting ? 'Signing in…' : 'Login'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-medium text-slate-800 dark:text-slate-200">
                    Demo credentials – change before real deployment.
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    Username: admin · Password: admin123
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Student/demo project only. Not an official authorized blood-bank system unless
            authorization is provided by the concerned organization.
          </p>
        </div>
      </div>
    </div>
  );
}
