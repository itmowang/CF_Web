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

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 via-base-100 to-base-200">
      {/* Modern Navigation Bar */}
      <div className="navbar bg-base-100/95 backdrop-blur-md shadow-xl border-b border-base-300/50 sticky top-0 z-50 px-4 lg:px-8">
        <div className="flex-1">
          <Link to="/dashboard" className="btn btn-ghost normal-case hover:scale-105 transition-all duration-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
              </div>
              <span className="hidden lg:inline text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Subdomain Manager
              </span>
            </div>
          </Link>
        </div>
        
        <div className="flex-none">
          <div className="flex items-center gap-2">
            {/* Navigation Links */}
            <Link 
              to="/domains" 
              className={`btn btn-ghost gap-2 normal-case ${isActive('/domains') ? 'bg-primary/10 text-primary border border-primary/20' : ''}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
              <span className="hidden md:inline">{t('domain.myDomains')}</span>
            </Link>
            
            <Link 
              to="/domains/apply" 
              className={`btn btn-ghost gap-2 normal-case ${isActive('/domains/apply') ? 'bg-secondary/10 text-secondary border border-secondary/20' : ''}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden md:inline">{t('domain.applyDomain')}</span>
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
                  <span className="text-xs font-semibold">{t('settings.theme')}</span>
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
                  <span className="text-xs font-semibold">{t('settings.language')}</span>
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
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-base-300">
                  {user?.username[0].toUpperCase()}
                </div>
              </label>
              <ul tabIndex={0} className="mt-3 p-2 shadow-2xl menu menu-sm dropdown-content bg-base-100 rounded-xl w-56 border border-base-300">
                <li className="menu-title px-3 py-2">
                  <span className="flex items-center gap-2 text-sm">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {user?.username}
                  </span>
                </li>
                <div className="divider my-1"></div>
                <li>
                  <Link to="/account" className="gap-2 rounded-lg">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {t('settings.profile')}
                  </Link>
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
