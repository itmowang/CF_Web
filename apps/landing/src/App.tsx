import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

function App() {
  const { t, i18n } = useTranslation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const services = [
    {
      id: 'domain',
      icon: (
        <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </svg>
      ),
      gradient: 'from-blue-500 to-cyan-500',
      url: 'https://1da01ae0.subdomain-manager-web.pages.dev',
      available: true
    },
    {
      id: 'email',
      icon: (
        <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      gradient: 'from-purple-500 to-pink-500',
      url: '#',
      available: false
    }
  ];

  const features = [
    {
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      key: 'free'
    },
    {
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      key: 'fast'
    },
    {
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      key: 'secure'
    },
    {
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      key: 'support'
    }
  ];

  return (
    <div className="min-h-screen bg-base-200">
      {/* Navigation */}
      <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-base-100/95 backdrop-blur-md shadow-lg' : 'bg-transparent'}`}>
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                服务中心
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => i18n.changeLanguage(i18n.language === 'zh' ? 'en' : 'zh')}
                className="btn btn-ghost btn-sm"
              >
                {i18n.language === 'zh' ? '🇨🇳 中文' : '🇬🇧 EN'}
              </button>
              <a href="https://1da01ae0.subdomain-manager-web.pages.dev/login" className="btn btn-ghost btn-sm">
                登录
              </a>
              <a href="https://1da01ae0.subdomain-manager-web.pages.dev/register" className="btn btn-primary btn-sm">
                注册
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 animate-gradient"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00em0wLTEwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHptMC0xMGMwLTIuMjEtMS43OS00LTQtNHMtNCAxLjc5LTQgNCAxLjc5IDQgNCA0IDQtMS43OSA0LTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center text-white">
            <h1 className="text-6xl md:text-8xl font-bold mb-6 animate-float">
              {t('hero.title')}
            </h1>
            <p className="text-xl md:text-2xl mb-12 opacity-90 max-w-3xl mx-auto">
              {t('hero.subtitle')}
            </p>
            <div className="flex gap-4 justify-center">
              <a href="https://1da01ae0.subdomain-manager-web.pages.dev/register" className="btn btn-lg bg-white text-blue-600 hover:bg-gray-100 border-0">
                {t('hero.getStarted')}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
              <a href="#services" className="btn btn-lg btn-outline text-white border-white hover:bg-white hover:text-blue-600">
                {t('hero.learnMore')}
              </a>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 bg-base-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-4">{t('services.title')}</h2>
            <p className="text-xl text-base-content/60">{t('services.subtitle')}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {services.map((service) => (
              <div key={service.id} className="service-card bg-base-200 p-8 shadow-2xl">
                <div className={`w-20 h-20 bg-gradient-to-br ${service.gradient} flex items-center justify-center text-white mb-6`}>
                  {service.icon}
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-3xl font-bold">{t(`services.${service.id}.title`)}</h3>
                  <span className={`badge ${service.available ? 'badge-success' : 'badge-warning'} badge-lg`}>
                    {t(`services.${service.id}.status`)}
                  </span>
                </div>
                
                <p className="text-base-content/70 mb-6 text-lg">
                  {t(`services.${service.id}.description`)}
                </p>
                
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-success" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm">{t(`services.${service.id}.features.${i}`)}</span>
                    </div>
                  ))}
                </div>
                
                <a
                  href={service.url}
                  className={`btn btn-lg w-full ${service.available ? 'btn-primary' : 'btn-disabled'}`}
                  target={service.available ? '_blank' : undefined}
                  rel={service.available ? 'noopener noreferrer' : undefined}
                >
                  {t(`services.${service.id}.action`)}
                  {service.available && (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  )}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-base-200">
        <div className="container mx-auto px-4">
          <h2 className="text-5xl font-bold text-center mb-16">{t('features.title')}</h2>
          
          <div className="grid md:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div key={feature.key} className="text-center p-6 bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
                <div className="flex justify-center mb-4 text-primary">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{t(`features.${feature.key}.title`)}</h3>
                <p className="text-base-content/70">{t(`features.${feature.key}.description`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {[
              { value: '10K+', key: 'users' },
              { value: '50K+', key: 'domains' },
              { value: '99.9%', key: 'uptime' },
              { value: '100+', key: 'countries' }
            ].map((stat) => (
              <div key={stat.key}>
                <div className="text-5xl font-bold mb-2">{stat.value}</div>
                <div className="text-xl opacity-90">{t(`stats.${stat.key}`)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-base-100">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-5xl font-bold mb-6">{t('cta.title')}</h2>
          <p className="text-xl text-base-content/60 mb-8 max-w-2xl mx-auto">{t('cta.subtitle')}</p>
          <a href="https://1da01ae0.subdomain-manager-web.pages.dev/register" className="btn btn-primary btn-lg">
            {t('cta.button')}
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-base-300 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-xl font-bold">服务中心</span>
              </div>
              <p className="text-base-content/60">{t('footer.description')}</p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">{t('footer.services')}</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-base-content/60 hover:text-primary">{t('footer.domain')}</a></li>
                <li><a href="#" className="text-base-content/60 hover:text-primary">{t('footer.email')}</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">{t('footer.support')}</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-base-content/60 hover:text-primary">{t('footer.docs')}</a></li>
                <li><a href="#" className="text-base-content/60 hover:text-primary">{t('footer.api')}</a></li>
                <li><a href="#" className="text-base-content/60 hover:text-primary">{t('footer.status')}</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">{t('footer.legal')}</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-base-content/60 hover:text-primary">{t('footer.terms')}</a></li>
                <li><a href="#" className="text-base-content/60 hover:text-primary">{t('footer.privacy')}</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-base-content/10 pt-8 text-center text-base-content/60">
            <p>© 2026 服务中心. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
