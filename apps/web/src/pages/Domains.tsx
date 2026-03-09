import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Card, Badge, Button } from '@subdomain-manager/ui';
import { Link } from 'react-router-dom';

interface Domain {
  id: number;
  domain: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  zone_id?: string;
}

interface DNSRecord {
  id: number;
  domain_id: number;
  type: string;
  name: string;
  content: string;
  ttl: number;
  cf_record_id?: string;
  created_at: string;
}

const Domains: React.FC = () => {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [filteredDomains, setFilteredDomains] = useState<Domain[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // DNS Management
  const [showDNSModal, setShowDNSModal] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null);
  const [dnsRecords, setDnsRecords] = useState<DNSRecord[]>([]);
  const [loadingDNS, setLoadingDNS] = useState(false);
  const [showAddDNSModal, setShowAddDNSModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<DNSRecord | null>(null);
  const [dnsForm, setDnsForm] = useState({
    type: 'A',
    name: '',
    content: '',
    ttl: 3600,
  });
  
  const { t } = useTranslation();

  useEffect(() => {
    loadDomains();
  }, []);

  useEffect(() => {
    filterDomains();
  }, [domains, searchTerm, statusFilter]);

  const loadDomains = async () => {
    try {
      const response = await axios.get('/api/domains/list');
      setDomains(response.data);
    } catch (error) {
      console.error('Failed to load domains', error);
    } finally {
      setLoading(false);
    }
  };

  const filterDomains = () => {
    let filtered = domains;

    if (searchTerm) {
      filtered = filtered.filter(d => 
        d.domain.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(d => d.status === statusFilter);
    }

    setFilteredDomains(filtered);
  };

  const handleDelete = async (id: number, domain: string) => {
    if (!confirm(t('domain.deleteConfirm'))) return;

    try {
      await axios.delete(`/api/domains/${id}`);
      loadDomains();
    } catch (error) {
      console.error('Failed to delete domain', error);
      alert(t('messages.deleteFailed'));
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert(`${t('messages.copied')}: ${text}`);
  };

  const openDNSManager = async (domain: Domain) => {
    if (domain.status !== 'approved') {
      alert(t('domain.dnsOnlyForApproved'));
      return;
    }
    
    setSelectedDomain(domain);
    setShowDNSModal(true);
    setLoadingDNS(true);
    
    try {
      const response = await axios.get(`/api/domains/${domain.id}/dns`);
      setDnsRecords(response.data);
    } catch (error) {
      console.error('Failed to load DNS records', error);
      alert(t('messages.loadFailed'));
    } finally {
      setLoadingDNS(false);
    }
  };

  const handleAddDNS = () => {
    setEditingRecord(null);
    setDnsForm({
      type: 'A',
      name: selectedDomain?.domain || '',
      content: '',
      ttl: 3600,
    });
    setShowAddDNSModal(true);
  };

  const handleEditDNS = (record: DNSRecord) => {
    setEditingRecord(record);
    setDnsForm({
      type: record.type,
      name: record.name,
      content: record.content,
      ttl: record.ttl,
    });
    setShowAddDNSModal(true);
  };

  const handleSaveDNS = async () => {
    if (!selectedDomain) return;
    
    try {
      const payload = {
        type: dnsForm.type,
        content: dnsForm.content,
        ttl: dnsForm.ttl,
      };
      
      if (editingRecord) {
        await axios.put(`/api/domains/${selectedDomain.id}/dns/${editingRecord.id}`, payload);
      } else {
        await axios.post(`/api/domains/${selectedDomain.id}/dns`, payload);
      }
      
      setShowAddDNSModal(false);
      
      const response = await axios.get(`/api/domains/${selectedDomain.id}/dns`);
      setDnsRecords(response.data);
    } catch (error: any) {
      console.error('Failed to save DNS record', error);
      alert(error.response?.data?.error || t('messages.saveFailed'));
    }
  };

  const handleDeleteDNS = async (recordId: number) => {
    if (!selectedDomain) return;
    if (!confirm(t('domain.deleteRecordConfirm'))) return;
    
    try {
      await axios.delete(`/api/domains/${selectedDomain.id}/dns/${recordId}`);
      
      const response = await axios.get(`/api/domains/${selectedDomain.id}/dns`);
      setDnsRecords(response.data);
    } catch (error) {
      console.error('Failed to delete DNS record', error);
      alert(t('messages.deleteFailed'));
    }
  };

  const getStatusConfig = (status: string) => {
    const configs: any = {
      pending: {
        variant: 'warning',
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        text: t('domain.pending'),
      },
      approved: {
        variant: 'success',
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        text: t('domain.activeDomains'),
      },
      rejected: {
        variant: 'error',
        icon: (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        text: t('domain.rejected'),
      }
    };
    return configs[status] || configs.pending;
  };

  const stats = {
    total: domains.length,
    pending: domains.filter(d => d.status === 'pending').length,
    approved: domains.filter(d => d.status === 'approved').length,
    rejected: domains.filter(d => d.status === 'rejected').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {t('domain.myDomains')}
          </h1>
          <p className="text-base-content/60 mt-2">{t('domain.manageSubdomains')}</p>
        </div>
        <Link to="/domains/apply">
          <Button className="gap-2 shadow-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {t('domain.applyDomain')}
          </Button>
        </Link>
      </div>

      {domains.length === 0 ? (
        <Card className="text-center py-16 bg-gradient-to-br from-base-100 to-base-200">
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-base-300/50 rounded-full">
              <svg className="w-16 h-16 text-base-content/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">{t('domain.noDomains')}</h3>
              <p className="text-base-content/60 mb-4">{t('domain.startApplying')}</p>
              <Link to="/domains/apply">
                <Button className="gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  {t('domain.applyNow')}
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card hoverable className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-xl">
                  <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-base-content/60">{t('domain.totalDomains')}</p>
                  <p className="text-3xl font-bold text-primary">{stats.total}</p>
                </div>
              </div>
            </Card>

            <Card hoverable className="bg-gradient-to-br from-warning/10 to-warning/5 border-warning/20">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-warning/20 rounded-xl">
                  <svg className="w-8 h-8 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-base-content/60">{t('domain.pending')}</p>
                  <p className="text-3xl font-bold text-warning">{stats.pending}</p>
                </div>
              </div>
            </Card>

            <Card hoverable className="bg-gradient-to-br from-success/10 to-success/5 border-success/20">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-success/20 rounded-xl">
                  <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-base-content/60">{t('domain.activeDomains')}</p>
                  <p className="text-3xl font-bold text-success">{stats.approved}</p>
                </div>
              </div>
            </Card>

            <Card hoverable className="bg-gradient-to-br from-error/10 to-error/5 border-error/20">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-error/20 rounded-xl">
                  <svg className="w-8 h-8 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-base-content/60">{t('domain.rejected')}</p>
                  <p className="text-3xl font-bold text-error">{stats.rejected}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Search and Filter Bar */}
          <Card className="bg-gradient-to-br from-base-100 to-base-200">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-base-content/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    placeholder={t('domain.searchDomains')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input input-bordered w-full pl-12 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary transition-all"
                  />
                </div>
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="select select-bordered bg-white dark:bg-gray-800 min-w-[180px]"
              >
                <option value="all">{t('domain.allStatus')}</option>
                <option value="pending">{t('domain.pending')}</option>
                <option value="approved">{t('domain.activeDomains')}</option>
                <option value="rejected">{t('domain.rejected')}</option>
              </select>
            </div>
          </Card>

          {/* Domains List */}
          {filteredDomains.length === 0 ? (
            <Card className="text-center py-12">
              <div className="flex flex-col items-center gap-3">
                <svg className="w-12 h-12 text-base-content/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="text-lg text-base-content/60">{t('domain.noDomainsFound')}</p>
              </div>
            </Card>
          ) : (
            <Card noPadding className="overflow-hidden border-2 border-base-300">
              <div className="overflow-x-auto">
                <table className="table">
                  <thead className="bg-base-200">
                    <tr>
                      <th className="text-base">{t('domain.domainName')}</th>
                      <th className="text-base">{t('domain.status')}</th>
                      <th className="text-base">{t('domain.created')}</th>
                      <th className="text-base text-right">{t('common.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDomains.map((domain) => {
                      const config = getStatusConfig(domain.status);
                      return (
                        <tr key={domain.id} className="hover:bg-base-200/50 transition-colors">
                          <td>
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-primary/10 rounded-lg">
                                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                </svg>
                              </div>
                              <div>
                                <div className="font-semibold text-base">{domain.domain}</div>
                                <div className="text-xs text-base-content/60">{t('domain.id')}: {domain.id}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <Badge variant={config.variant}>
                              <div className="flex items-center gap-1">
                                {config.icon}
                                <span>{config.text}</span>
                              </div>
                            </Badge>
                          </td>
                          <td className="text-base-content/60">
                            <div>{new Date(domain.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                            <div className="text-xs">{new Date(domain.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
                          </td>
                          <td>
                            <div className="flex gap-2 justify-end">
                              {domain.status === 'approved' && (
                                <Button
                                  size="sm"
                                  variant="primary"
                                  onClick={() => openDNSManager(domain)}
                                  className="gap-1"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  </svg>
                                  DNS
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => copyToClipboard(domain.domain)}
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                              </Button>
                              <Button
                                size="sm"
                                variant="error"
                                onClick={() => handleDelete(domain.id, domain.domain)}
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}

      {/* DNS Management Modal */}
      {showDNSModal && selectedDomain && (
        <div className="modal modal-open">
          <div className="modal-box max-w-4xl">
            <h3 className="font-bold text-2xl mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              DNS Records - {selectedDomain.domain}
            </h3>

            {loadingDNS ? (
              <div className="flex items-center justify-center py-12">
                <span className="loading loading-spinner loading-lg text-primary"></span>
              </div>
            ) : dnsRecords.length === 0 ? (
              <div className="text-center py-12 bg-gradient-to-br from-base-100 to-base-200 rounded-lg border-2 border-dashed border-base-300">
                <svg className="w-16 h-16 mx-auto text-base-content/30 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <h4 className="text-lg font-semibold mb-2">No DNS Record Configured</h4>
                <p className="text-base-content/60 mb-4">Configure where your domain points to</p>
                <Button onClick={handleAddDNS} className="gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add DNS Record
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {dnsRecords.map((record) => (
                  <Card key={record.id} className="bg-gradient-to-br from-primary/5 to-primary/10 border-2 border-primary/20">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-primary/20 rounded-lg">
                            <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <div>
                            <h4 className="font-bold text-lg">DNS Record</h4>
                            <p className="text-sm text-base-content/60">
                              Created {new Date(record.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditDNS(record)}
                            className="gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="error"
                            onClick={() => handleDeleteDNS(record.id)}
                            className="gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-base-100/50 rounded-lg p-4">
                        <div>
                          <label className="text-xs font-semibold text-base-content/60 uppercase tracking-wide">Record Type</label>
                          <div className="mt-1">
                            <span className="badge badge-primary badge-lg">{record.type}</span>
                          </div>
                        </div>
                        
                        <div>
                          <label className="text-xs font-semibold text-base-content/60 uppercase tracking-wide">TTL</label>
                          <div className="mt-1 flex items-center gap-2">
                            <svg className="w-4 h-4 text-base-content/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-semibold">{record.ttl} seconds</span>
                          </div>
                        </div>

                        <div className="md:col-span-2">
                          <label className="text-xs font-semibold text-base-content/60 uppercase tracking-wide">Domain Name</label>
                          <div className="mt-1 flex items-center gap-2 bg-base-200 rounded-lg p-3">
                            <svg className="w-5 h-5 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                            </svg>
                            <code className="font-mono text-sm font-semibold flex-1">{record.name}</code>
                            <button
                              className="btn btn-ghost btn-xs"
                              onClick={() => copyToClipboard(record.name)}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        <div className="md:col-span-2">
                          <label className="text-xs font-semibold text-base-content/60 uppercase tracking-wide">Points To</label>
                          <div className="mt-1 flex items-center gap-2 bg-base-200 rounded-lg p-3">
                            <svg className="w-5 h-5 text-success flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            <code className="font-mono text-sm font-semibold flex-1 break-all">{record.content}</code>
                            <button
                              className="btn btn-ghost btn-xs"
                              onClick={() => copyToClipboard(record.content)}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        {record.cf_record_id && (
                          <div className="md:col-span-2">
                            <div className="flex items-center gap-2 text-sm text-success">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span>Synced with Cloudflare</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            <div className="modal-action">
              <button
                className="btn"
                onClick={() => {
                  setShowDNSModal(false);
                  setSelectedDomain(null);
                  setDnsRecords([]);
                }}
              >
                Close
              </button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => {
            setShowDNSModal(false);
            setSelectedDomain(null);
            setDnsRecords([]);
          }}></div>
        </div>
      )}

      {/* Add/Edit DNS Record Modal */}
      {showAddDNSModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-xl mb-4">
              {editingRecord ? 'Edit DNS Record' : 'Add DNS Record'}
            </h3>

            <div className="space-y-4">
              <div className="alert alert-info">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <div>
                  <div className="font-semibold">Domain: {selectedDomain?.domain}</div>
                  <div className="text-sm">You can only modify the DNS record content (where it points to). The domain name cannot be changed.</div>
                </div>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Record Type</span>
                </label>
                <select
                  className="select select-bordered w-full"
                  value={dnsForm.type}
                  onChange={(e) => setDnsForm({ ...dnsForm, type: e.target.value })}
                >
                  <option value="A">A (IPv4 Address)</option>
                  <option value="AAAA">AAAA (IPv6 Address)</option>
                  <option value="CNAME">CNAME (Canonical Name)</option>
                  <option value="TXT">TXT (Text Record)</option>
                </select>
                <label className="label">
                  <span className="label-text-alt">Select the type of DNS record</span>
                </label>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Domain Name (Read-only)</span>
                </label>
                <input
                  type="text"
                  className="input input-bordered w-full font-mono bg-base-200"
                  value={selectedDomain?.domain}
                  disabled
                />
                <label className="label">
                  <span className="label-text-alt">This is your registered domain and cannot be changed</span>
                </label>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Points To (Content)</span>
                </label>
                <input
                  type="text"
                  className="input input-bordered w-full font-mono"
                  value={dnsForm.content}
                  onChange={(e) => setDnsForm({ ...dnsForm, content: e.target.value })}
                  placeholder={
                    dnsForm.type === 'A' ? '192.0.2.1' :
                    dnsForm.type === 'AAAA' ? '2001:0db8::1' :
                    dnsForm.type === 'CNAME' ? 'target.example.com' :
                    'Text content'
                  }
                />
                <label className="label">
                  <span className="label-text-alt">
                    {dnsForm.type === 'A' && 'Enter the IPv4 address where your domain should point'}
                    {dnsForm.type === 'AAAA' && 'Enter the IPv6 address where your domain should point'}
                    {dnsForm.type === 'CNAME' && 'Enter the target domain name'}
                    {dnsForm.type === 'TXT' && 'Enter text content for verification or other purposes'}
                  </span>
                </label>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">TTL (Time To Live)</span>
                </label>
                <select
                  className="select select-bordered w-full"
                  value={dnsForm.ttl}
                  onChange={(e) => setDnsForm({ ...dnsForm, ttl: parseInt(e.target.value) })}
                >
                  <option value="60">1 minute (60s)</option>
                  <option value="300">5 minutes (300s)</option>
                  <option value="1800">30 minutes (1800s)</option>
                  <option value="3600">1 hour (3600s) - Recommended</option>
                  <option value="7200">2 hours (7200s)</option>
                  <option value="86400">1 day (86400s)</option>
                </select>
                <label className="label">
                  <span className="label-text-alt">How long DNS servers should cache this record</span>
                </label>
              </div>
            </div>

            <div className="modal-action">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setShowAddDNSModal(false);
                  setEditingRecord(null);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary gap-2"
                onClick={handleSaveDNS}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {editingRecord ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => {
            setShowAddDNSModal(false);
            setEditingRecord(null);
          }}></div>
        </div>
      )}
    </div>
  );
};

export default Domains;
