import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Card, Table, Input, Button } from '@subdomain-manager/ui';

interface Zone {
  id: string;
  name: string;
  status: string;
  account?: {
    name: string;
  };
}

interface EnabledDomain {
  zone_id: string;
  domain_name: string;
  enabled: boolean;
}

const Cloudflare: React.FC = () => {
  const [zones, setZones] = useState<Zone[]>([]);
  const [enabledDomains, setEnabledDomains] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiToken, setApiToken] = useState('');
  const [tokenSaved, setTokenSaved] = useState(false);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    checkTokenStatus();
    loadEnabledDomains();
  }, []);

  useEffect(() => {
    if (tokenSaved) {
      loadZones();
    }
  }, [tokenSaved]);

  const loadEnabledDomains = async () => {
    try {
      const response = await axios.get('/api/admin/enabled-domains');
      if (response.data && Array.isArray(response.data)) {
        const enabled = new Set(
          response.data
            .filter((d: EnabledDomain) => d.enabled)
            .map((d: EnabledDomain) => d.domain_name)
        );
        setEnabledDomains(enabled);
      }
    } catch (error) {
      console.error('Failed to load enabled domains', error);
    }
  };

  const checkTokenStatus = async () => {
    try {
      const response = await axios.get('/api/cloudflare/token/status');
      setTokenSaved(response.data.configured);
    } catch (error) {
      console.error('Failed to check token status', error);
    } finally {
      setLoading(false);
    }
  };

  const loadZones = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/cloudflare/zones');
      if (response.data.result) {
        setZones(response.data.result);
      }
    } catch (error: any) {
      console.error('Failed to load zones', error);
      if (error.response?.status === 400) {
        setError('Cloudflare API token not configured');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDomain = async (zoneName: string, zoneId: string) => {
    const newEnabled = new Set(enabledDomains);
    if (newEnabled.has(zoneName)) {
      newEnabled.delete(zoneName);
    } else {
      newEnabled.add(zoneName);
    }
    setEnabledDomains(newEnabled);

    // 保存到后端
    try {
      await axios.post('/api/admin/enabled-domains', {
        zone_id: zoneId,
        domain_name: zoneName,
        enabled: newEnabled.has(zoneName)
      });
    } catch (error) {
      console.error('Failed to update domain status', error);
      // 回滚
      setEnabledDomains(enabledDomains);
    }
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      // 批量保存所有域名状态
      const updates = zones.map(zone => ({
        zone_id: zone.id,
        domain_name: zone.name,
        enabled: enabledDomains.has(zone.name)
      }));
      
      await axios.post('/api/admin/enabled-domains/batch', { domains: updates });
      alert('Domain settings saved successfully!');
    } catch (error) {
      console.error('Failed to save domain settings', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveToken = async () => {
    if (!apiToken.trim()) {
      setError('Please enter a valid API token');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/cloudflare/token', { token: apiToken });
      
      if (response.data.success) {
        setTokenSaved(true);
        setApiToken('');
        await loadZones();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save API token');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { 
      key: 'name', 
      title: 'Domain',
      width: '35%',
      render: (name: string) => (
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
          </svg>
          <span className="font-semibold">{name}</span>
        </div>
      )
    },
    { 
      key: 'status', 
      title: 'Status',
      width: '15%',
      align: 'center' as const,
      render: (status: string) => (
        <span className={`badge ${status === 'active' ? 'badge-success' : 'badge-warning'}`}>
          {status}
        </span>
      )
    },
    { 
      key: 'name',
      title: 'Enable for Subdomains',
      width: '25%',
      align: 'center' as const,
      render: (_: any, row: Zone) => (
        <div className="flex items-center justify-center gap-2">
          <input
            type="checkbox"
            className="toggle toggle-primary toggle-lg"
            checked={enabledDomains.has(row.name)}
            onChange={() => handleToggleDomain(row.name, row.id)}
          />
          <span className="text-sm font-medium">
            {enabledDomains.has(row.name) ? (
              <span className="text-success">Enabled</span>
            ) : (
              <span className="text-base-content/50">Disabled</span>
            )}
          </span>
        </div>
      )
    },
    { 
      key: 'id', 
      title: 'Zone ID',
      width: '25%',
      render: (id: string) => (
        <code className="text-xs bg-base-200 px-2 py-1 rounded">{id}</code>
      )
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          {t('admin.cloudflare')}
        </h1>
        <p className="text-base-content/60 mt-2">Configure Cloudflare API integration</p>
      </div>

      {/* API Token Configuration */}
      <Card className="border border-base-300 shadow-xl">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <div className="p-2 bg-warning/10 rounded-lg">
            <svg className="w-6 h-6 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          API Token Configuration
        </h2>

        {tokenSaved ? (
          <div className="alert alert-success shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h3 className="font-bold">API Token Configured</h3>
              <div className="text-xs">Your Cloudflare API token is set up and ready to use</div>
            </div>
            <button className="btn btn-sm btn-ghost" onClick={() => setTokenSaved(false)}>
              Update Token
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="alert alert-info">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <div className="text-sm">
                <div className="font-semibold">How to get your API Token:</div>
                <ol className="list-decimal list-inside mt-2 space-y-1">
                  <li>Go to Cloudflare Dashboard</li>
                  <li>Navigate to My Profile → API Tokens</li>
                  <li>Create a token with Zone:Read and DNS:Edit permissions</li>
                  <li>Copy and paste the token below</li>
                </ol>
              </div>
            </div>

            <Input
              label="Cloudflare API Token"
              type="password"
              value={apiToken}
              onChange={(e) => setApiToken(e.target.value)}
              placeholder="Enter your Cloudflare API token"
              error={error}
            />

            <Button onClick={handleSaveToken} className="gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              Save API Token
            </Button>
          </div>
        )}
      </Card>

      {/* Zones List */}
      <Card className="border border-base-300 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              Available Zones
            </h2>
            <p className="text-sm text-base-content/60 mt-1">
              Enable domains that users can choose for subdomain creation
            </p>
          </div>
          <button className="btn btn-primary btn-sm gap-2" onClick={loadZones}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>

        {zones.length === 0 ? (
          <div className="text-center py-16 bg-gradient-to-br from-base-100 to-base-200 rounded-xl">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-base-300/50 rounded-full">
                <svg className="w-16 h-16 text-base-content/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">No zones found</h3>
                <p className="text-base-content/60">Configure your API token to see available zones</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="alert alert-info mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <div className="text-sm">
                <div className="font-semibold">Domain Selection</div>
                <div>Toggle the switch to enable/disable domains for subdomain creation. Only enabled domains will appear in the user frontend.</div>
              </div>
            </div>

            <div className="overflow-x-auto mb-6">
              <Table columns={columns} data={zones} hoverable />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-base-300">
              <div className="text-sm text-base-content/60">
                <span className="font-semibold text-success">{enabledDomains.size}</span> of {zones.length} domains enabled
              </div>
              <Button 
                onClick={handleSaveAll} 
                loading={saving}
                className="gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save All Settings
              </Button>
            </div>
          </>
        )}
      </Card>

      {/* Instructions */}
      <Card className="border border-info/20 bg-gradient-to-br from-info/5 to-info/10 shadow-xl">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-info" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Integration Guide
        </h3>
        <div className="prose prose-sm max-w-none">
          <p className="text-base-content/70">
            Once configured, the system will automatically create DNS records in your Cloudflare zones when domain applications are approved.
          </p>
          <ul className="text-base-content/70 space-y-2 mt-4">
            <li>✓ Automatic DNS record creation</li>
            <li>✓ Support for A, AAAA, CNAME, and TXT records</li>
            <li>✓ Real-time zone status monitoring</li>
            <li>✓ Secure API token storage</li>
          </ul>
        </div>
      </Card>
    </div>
  );
};

export default Cloudflare;
