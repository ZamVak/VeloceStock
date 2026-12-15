import React, { useState } from 'react';
import { CheckCircle2, KeyRound, RotateCcw, Shield, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useInventory } from '../../context/InventoryContext';
import { useTheme } from '../../context/ThemeContext';

export const SettingsView: React.FC = () => {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const { resetDemoData } = useInventory();
  const { theme, toggleTheme } = useTheme();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<string | null>(null);
  const [passErr, setPassErr] = useState<string | null>(null);

  const [resetDone, setResetDone] = useState(false);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    if (!name.trim() || !email.includes('@')) {
      setProfileErr('Please provide a valid name and email.');
      return;
    }
    const res = updateProfile(name, email);
    if (res.ok) setProfileMsg('Profile updated successfully.');
    else setProfileErr(res.error || 'Could not update profile.');
  };

  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    setPassErr(null);
    if (newPass.length < 6) {
      setPassErr('New password must be at least 6 characters.');
      return;
    }
    const res = changePassword(currPass, newPass);
    if (res.ok) {
      setPassMsg('Password changed successfully.');
      setCurrPass('');
      setNewPass('');
    } else {
      setPassErr(res.error || 'Could not change password.');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Profile Settings */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <UserCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Admin Profile
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            <Shield className="h-3 w-3" />
            {user?.role}
          </span>
        </div>

        <form onSubmit={handleProfileSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div className="sm:col-span-2 flex items-center justify-between">
            <div>
              {profileMsg && (
                <span className="text-xs text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {profileMsg}
                </span>
              )}
              {profileErr && <span className="text-xs text-rose-600">{profileErr}</span>}
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>

      {/* Password Update */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <KeyRound className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Security & Password
          </h2>
        </div>

        <form onSubmit={handlePasswordSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Current Password
            </label>
            <input
              type="password"
              value={currPass}
              onChange={(e) => setCurrPass(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              New Password
            </label>
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
          <div className="sm:col-span-2 flex items-center justify-between">
            <div>
              {passMsg && (
                <span className="text-xs text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {passMsg}
                </span>
              )}
              {passErr && <span className="text-xs text-rose-600">{passErr}</span>}
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>

      {/* Workspace Preferences & Data */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Workspace & Data Controls
        </h2>

        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-xs font-medium text-slate-900 dark:text-white">
              Appearance Theme
            </div>
            <div className="text-xs text-slate-500">
              Currently using {theme === 'light' ? 'Light' : 'Dark'} mode
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="px-3.5 py-1.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Switch to {theme === 'light' ? 'Dark' : 'Light'}
          </button>
        </div>

        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-xs font-medium text-slate-900 dark:text-white">
              Reset Demo Inventory Data
            </div>
            <div className="text-xs text-slate-500">
              Restore default SKUs, suppliers, categories, and audit logs
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setResetDone(true);
              setTimeout(() => setResetDone(false), 3000);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-xl border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {resetDone ? 'Restored!' : 'Reset Data'}
          </button>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <div className="text-xs font-medium text-slate-900 dark:text-white">
              Session Sign Out
            </div>
            <div className="text-xs text-slate-500">
              End current admin session on this device
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="px-3.5 py-1.5 text-xs font-medium rounded-xl bg-rose-600 hover:bg-rose-700 text-white"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
