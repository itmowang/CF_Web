import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';

const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 via-base-100 to-base-200">
      {/* Modern Admin Navigation Bar */}
      <div className="navbar bg-base-100/95 backdrop-blur-md shadow-xl border-b border-base-300/50 sticky top-0 z-50 px-4 lg:px-8">
        <div className="flex-1">
          <Link to="/dashboard" className="btn btn-ghost normal-case hover:scale-105 transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-error to-warning rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="hidden lg:inline text-xl font-bold bg-gradient-to-r from-error to-warning bg-clip-text text-transparent">
                Admin Panel
              </span>
            </div>
          </Link>
        </div>
        
        <div className="flex-none">
          <div className="flex items-center gap-2">
            {/* Navigation Links */}
            <Link 
              to="/dashboard" 
              className={`btn btn-ghost gap-2 normal-case ${isActive('/dashboard') ? 'bg-primary/10 text-primary border border-primary/20' : ''}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="hidden md:inline">{t('admin.dashboard')}</span>
            </Link>
            
            <Link 
              to="/domains/pending" 
              className={`btn btn-ghost gap-2 normal-case ${isActive('/domains/pending') ? 'bg-warning/10 text-warning border border-warning/20' : ''}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="hidden md:inline">{t('admin.pendingDomains')}</span>
            </Link>
            
            <Link 
              to="/users" 
              className={`btn btn-ghost gap-2 normal-case ${isActive('/users') ? 'bg-secondary/10 text-secondary border border-secondary/20' : ''}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <span className="hidden md:inline">{t('admin.users')}</span>
            </Link>
            
            <Link 
              to="/cloudflare" 
              className={`btn btn-ghost gap-2 normal-case ${isActive('/cloudflare') ? 'bg-accent/10 text-accent border border-accent/20' : ''}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
              <span className="hidden md:inline">{t('admin.cloudflare')}</span>
            </Link>
            
            <Link 
              to="/reserved-prefixes" 
              className={`btn btn-ghost gap-2 normal-case ${isActive('/reserved-prefixes') ? 'bg-error/10 text-error border border-error/20' : ''}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              <span className="hidden md:inline">{t('reserved.title')}</span>
            </Link>
            
            <div className="divider divider-horizontal mx-2"></div>
            
            {/* Theme Dropdown */}
            <div className="dropdown dropdown-end">
              <label tabIndex={0} className="btn btn-ghost btn-circle">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
              </label>
              <ul tabIndex={0} className="mt-3 p-2 shadow-2xl menu menu-sm dropdown-content bg-base-100 rounded-xl w-40 border border-base-300">
                <li className="menu-title px-3 py-2">
                  <span className="text-xs font-semibold">Theme</span>
                </li>
                {['light', 'dark', 'corporate', 'synthwave'].map((t) => (
                  <li key={t}>
                    <a onClick={() => setTheme(t as any)} className={`rounded-lg ${theme === t ? 'active' : ''}`}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Language Dropdown */}
            <div className="dropdown dropdown-end">
              <label tabIndex={0} className="btn btn-ghost btn-circle">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                </svg>
              </label>
              <ul tabIndex={0} className="mt-3 p-2 shadow-2xl menu menu-sm dropdown-content bg-base-100 rounded-xl w-32 border border-base-300">
                <li className="menu-title px-3 py-2">
                  <span className="text-xs font-semibold">Language</span>
                </li>
                <li>
                  <a onClick={() => i18n.changeLanguage('zh')} className={`rounded-lg ${i18n.language === 'zh' ? 'active' : ''}`}>
                    🇨🇳 中文
                  </a>
                </li>
                <li>
                  <a onClick={() => i18n.changeLanguage('en')} className={`rounded-lg ${i18n.language === 'en' ? 'active' : ''}`}>
                    🇬🇧 English
                  </a>
                </li>
              </ul>
            </div>

            {/* User Menu */}
            <div className="dropdown dropdown-end">
              <label tabIndex={0} className="btn btn-ghost btn-circle avatar hover:scale-110 transition-transform">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-error to-warning flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-base-300">
                  {user?.username[0].toUpperCase()}
                </div>
              </label>
              <ul tabIndex={0} className="mt-3 p-2 shadow-2xl menu menu-sm dropdown-content bg-base-100 rounded-xl w-56 border border-base-300">
                <li className="menu-title px-3 py-2">
                  <span className="flex items-center gap-2 text-sm">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    {user?.username}
                  </span>
                </li>
                <div className="divider my-1"></div>
                <li>
                  <a onClick={logout} className="gap-2 text-error rounded-lg hover:bg-error/10">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    {t('common.logout')}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;
