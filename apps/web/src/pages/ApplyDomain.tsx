import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Card, Button } from '@subdomain-manager/ui';

interface Zone {
  id: string;
  name: string;
}

const ApplyDomain: React.FC = () => {
  const [prefix, setPrefix] = useState('');
  const [mainDomain, setMainDomain] = useState('');
  const [availableDomains, setAvailableDomains] = useState<Zone[]>([]);
  const [loadingDomains, setLoadingDomains] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [availability, setAvailability] = useState<{
    available: boolean;
    message: string;
    status?: string;
    reserved?: boolean;
    reason?: string;
  } | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  // 加载可用域名列表
  useEffect(() => {
    loadAvailableDomains();
  }, []);

  // 实时检查域名可用性
  useEffect(() => {
    const checkAvailability = async () => {
      if (!prefix || !mainDomain || prefix.length < 2) {
        setAvailability(null);
        return;
      }

      setChecking(true);
      try {
        const response = await axios.post('/api/domains/check', { prefix, mainDomain });
        setAvailability(response.data);
      } catch (err) {
        console.error('Failed to check availability:', err);
        setAvailability(null);
      } finally {
        setChecking(false);
      }
    };

    const timer = setTimeout(checkAvailability, 500); // 防抖500ms
    return () => clearTimeout(timer);
  }, [prefix, mainDomain]);

  const loadAvailableDomains = async () => {
    try {
      setLoadingDomains(true);
      
      // 获取启用的域名列表（公开API，不需要认证）
      const enabledResponse = await axios.get('/api/cloudflare/enabled-domains');
      const enabledDomains = enabledResponse.data || [];
      
      if (enabledDomains.length > 0) {
        // 将启用的域名转换为Zone格式
        const zones = enabledDomains.map((d: any) => ({
          id: d.zone_id,
          name: d.domain_name
        }));
        
        setAvailableDomains(zones);
        setMainDomain(zones[0].name);
      } else {
        // 没有启用的域名
        setAvailableDomains([]);
        setMainDomain('');
      }
    } catch (err) {
      console.error('Failed to load domains:', err);
      // 加载失败时不显示任何域名
      setAvailableDomains([]);
      setMainDomain('');
    } finally {
      setLoadingDomains(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 检查域名是否可用
    if (availability && !availability.available) {
      setError(t('domain.domainTakenWithStatus'));
      return;
    }

    setLoading(true);

    try {
      await axios.post('/api/domains/apply', { prefix, mainDomain });
      navigate('/domains');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Application failed');
    } finally {
      setLoading(false);
    }
  };

  const fullDomain = prefix ? `${prefix}.${mainDomain}` : `your-subdomain.${mainDomain}`;

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
          {t('domain.applyDomain')}
        </h1>
        <p className="text-base-content/60 mt-3 text-lg">Request a new subdomain for your project</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-2 border-base-300 shadow-2xl bg-base-100">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Domain Prefix Input - Redesigned */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-bold text-lg">{t('domain.domainPrefix')}</span>
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-primary z-10">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder="mysite"
                  required
                  className="input w-full h-16 pl-14 pr-4 text-xl font-black
                    bg-white dark:bg-gray-800
                    border-3 border-base-300
                    focus:border-primary focus:ring-4 focus:ring-primary/20
                    hover:border-primary/50
                    transition-all duration-200
                    text-gray-900 dark:text-white
                    placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  style={{ color: 'inherit' }}
                />
              </div>
              <label className="label">
                <span className="label-text-alt text-base-content/60">Only lowercase letters, numbers, and hyphens allowed</span>
              </label>
              
              {/* Availability Indicator */}
              {prefix && prefix.length >= 2 && mainDomain && (
                <div className="mt-2">
                  {checking ? (
                    <div className="flex items-center gap-2 text-base-content/60">
                      <span className="loading loading-spinner loading-xs"></span>
                      <span className="text-sm">{t('domain.checkingAvailability')}</span>
                    </div>
                  ) : availability ? (
                    availability.available ? (
                      <div className="flex items-center gap-2 text-success">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm font-semibold">{t('domain.domainAvailable')}</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-error">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <div className="text-sm">
                          <span className="font-semibold">
                            {availability.reserved ? t('domain.prefixReserved') : t('domain.domainTaken')}
                          </span>
                          {availability.status && (
                            <span className="ml-1 text-xs">
                              ({t(`domain.${availability.status}`)})
                            </span>
                          )}
                          {availability.reason && (
                            <div className="text-xs mt-1 text-error/80">
                              {availability.reason}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  ) : null}
                </div>
              )}
            </div>

            {/* Main Domain Select - Redesigned */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-bold text-lg">{t('domain.mainDomain')}</span>
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-primary z-10 pointer-events-none">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                  </svg>
                </div>
                {loadingDomains ? (
                  <div className="w-full h-16 pl-14 pr-12 flex items-center
                    bg-white dark:bg-gray-800
                    border-3 border-base-300 rounded-lg">
                    <span className="loading loading-spinner loading-sm text-primary mr-2"></span>
                    <span className="text-base-content/60">Loading available domains...</span>
                  </div>
                ) : (
                  <select
                    value={mainDomain}
                    onChange={(e) => setMainDomain(e.target.value)}
                    disabled={availableDomains.length === 0}
                    className="select w-full h-16 pl-14 pr-12 text-xl font-black
                      bg-white dark:bg-gray-800
                      border-3 border-base-300
                      focus:border-primary focus:ring-4 focus:ring-primary/20
                      hover:border-primary/50
                      transition-all duration-200
                      text-gray-900 dark:text-white
                      appearance-none
                      disabled:opacity-50 disabled:cursor-not-allowed
                      [&>option]:bg-white [&>option]:dark:bg-gray-800
                      [&>option]:text-gray-900 [&>option]:dark:text-white
                      [&>option]:py-4
                      [&>option]:text-xl
                      [&>option]:font-semibold"
                    style={{ color: 'inherit' }}
                  >
                    {availableDomains.length === 0 ? (
                      <option value="">No domains available</option>
                    ) : (
                      availableDomains.map((domain) => (
                        <option 
                          key={domain.id} 
                          value={domain.name}
                          className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white py-4 text-xl font-semibold"
                        >
                          {domain.name}
                        </option>
                      ))
                    )}
                  </select>
                )}
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg className="w-6 h-6 text-base-content/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              <label className="label">
                <span className="label-text-alt text-base-content/60">
                  {availableDomains.length > 0 
                    ? `${availableDomains.length} domain${availableDomains.length > 1 ? 's' : ''} available from Cloudflare`
                    : 'No domains configured. Please contact administrator.'}
                </span>
              </label>
            </div>

            {/* Domain Preview - Redesigned */}
            <div className="relative overflow-hidden rounded-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 blur-2xl"></div>
              <div className="relative bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 border-3 border-primary/30 rounded-2xl p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary rounded-xl shadow-lg flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="w-8 h-8 text-primary-content">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-lg mb-3 text-base-content">Your domain will be:</div>
                    <div className="bg-white dark:bg-base-300 rounded-xl p-5 border-2 border-primary/30 shadow-lg">
                      <div className="text-2xl md:text-3xl font-mono font-black text-primary break-all">
                        {fullDomain}
                      </div>
                    </div>
                    {prefix && (
                      <div className="mt-3 flex items-center gap-2 text-base text-success font-bold">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span>Domain name looks good!</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="alert alert-error shadow-lg border-2 border-error animate-shake">
                <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-7 w-7" fill="none" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">{error}</span>
              </div>
            )}

            <Button 
              type="submit" 
              fullWidth 
              size="lg" 
              loading={loading} 
              disabled={availableDomains.length === 0 || !mainDomain}
              className="shadow-xl hover:shadow-2xl h-16"
            >
              {!loading && (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              <span className="text-xl font-bold">
                {availableDomains.length === 0 ? 'No Domains Available' : t('common.submit')}
              </span>
            </Button>
          </form>
        </Card>

        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-info/10 to-info/5 border-2 border-info/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <div className="p-2 bg-info/20 rounded-lg">
                <svg className="w-6 h-6 text-info" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span>How it works</span>
            </h3>
            <ol className="space-y-4">
              <li className="flex gap-4 items-start group">
                <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-info to-info/70 text-info-content rounded-full flex items-center justify-center text-base font-bold shadow-lg group-hover:scale-110 transition-transform">1</span>
                <div className="pt-1">
                  <div className="font-semibold text-base mb-1">Choose your subdomain prefix</div>
                  <div className="text-sm text-base-content/60">Pick a unique name for your subdomain</div>
                </div>
              </li>
              <li className="flex gap-4 items-start group">
                <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-info to-info/70 text-info-content rounded-full flex items-center justify-center text-base font-bold shadow-lg group-hover:scale-110 transition-transform">2</span>
                <div className="pt-1">
                  <div className="font-semibold text-base mb-1">Select a main domain</div>
                  <div className="text-sm text-base-content/60">Choose from available parent domains</div>
                </div>
              </li>
              <li className="flex gap-4 items-start group">
                <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-info to-info/70 text-info-content rounded-full flex items-center justify-center text-base font-bold shadow-lg group-hover:scale-110 transition-transform">3</span>
                <div className="pt-1">
                  <div className="font-semibold text-base mb-1">Submit your application</div>
                  <div className="text-sm text-base-content/60">Review and submit your request</div>
                </div>
              </li>
              <li className="flex gap-4 items-start group">
                <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-info to-info/70 text-info-content rounded-full flex items-center justify-center text-base font-bold shadow-lg group-hover:scale-110 transition-transform">4</span>
                <div className="pt-1">
                  <div className="font-semibold text-base mb-1">Wait for admin approval</div>
                  <div className="text-sm text-base-content/60">Our team will review your application</div>
                </div>
              </li>
              <li className="flex gap-4 items-start group">
                <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-success to-success/70 text-success-content rounded-full flex items-center justify-center text-base font-bold shadow-lg group-hover:scale-110 transition-transform">5</span>
                <div className="pt-1">
                  <div className="font-semibold text-base mb-1">Start using your subdomain!</div>
                  <div className="text-sm text-base-content/60">Configure and deploy your application</div>
                </div>
              </li>
            </ol>
          </Card>

          <Card className="bg-gradient-to-br from-warning/10 to-warning/5 border-2 border-warning/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <div className="p-2 bg-warning/20 rounded-lg">
                <svg className="w-6 h-6 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <span>Important Notes</span>
            </h3>
            <ul className="space-y-3">
              <li className="flex gap-3 items-start">
                <svg className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm">Subdomain names are <span className="font-semibold">case-insensitive</span></span>
              </li>
              <li className="flex gap-3 items-start">
                <svg className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm">Only <span className="font-semibold">alphanumeric characters and hyphens</span> allowed</span>
              </li>
              <li className="flex gap-3 items-start">
                <svg className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm">Approval typically takes <span className="font-semibold">1-2 business days</span></span>
              </li>
              <li className="flex gap-3 items-start">
                <svg className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm">You'll be <span className="font-semibold">notified once approved</span></span>
              </li>
            </ul>
          </Card>

          {/* Additional Tips Card */}
          <Card className="bg-gradient-to-br from-success/10 to-success/5 border-2 border-success/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <div className="p-2 bg-success/20 rounded-lg">
                <svg className="w-6 h-6 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <span>Pro Tips</span>
            </h3>
            <ul className="space-y-3">
              <li className="flex gap-3 items-start">
                <div className="w-2 h-2 bg-success rounded-full flex-shrink-0 mt-2"></div>
                <span className="text-sm">Choose a <span className="font-semibold">memorable and descriptive</span> subdomain name</span>
              </li>
              <li className="flex gap-3 items-start">
                <div className="w-2 h-2 bg-success rounded-full flex-shrink-0 mt-2"></div>
                <span className="text-sm">Keep it <span className="font-semibold">short and simple</span> for easy sharing</span>
              </li>
              <li className="flex gap-3 items-start">
                <div className="w-2 h-2 bg-success rounded-full flex-shrink-0 mt-2"></div>
                <span className="text-sm">Avoid using <span className="font-semibold">trademarked names</span></span>
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ApplyDomain;
