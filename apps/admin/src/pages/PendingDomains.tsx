import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Card, Table, Button, Modal } from '@subdomain-manager/ui';

interface PendingDomain {
  id: number;
  domain: string;
  username: string;
  email: string;
  created_at: string;
}

interface Zone {
  id: string;
  name: string;
}

const PendingDomains: React.FC = () => {
  const [domains, setDomains] = useState<PendingDomain[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState<PendingDomain | null>(null);
  const [selectedZone, setSelectedZone] = useState('');
  const [recordType, setRecordType] = useState('A');
  const [recordContent, setRecordContent] = useState('192.0.2.1');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const itemsPerPage = 6;
  const { t } = useTranslation();

  useEffect(() => {
    loadDomains();
    loadZones();
  }, []);

  const loadDomains = async () => {
    try {
      const response = await axios.get('/api/admin/domains/pending');
      setDomains(response.data);
    } catch (error) {
      console.error('Failed to load domains', error);
    } finally {
      setLoading(false);
    }
  };

  const loadZones = async () => {
    try {
      const response = await axios.get('/api/cloudflare/zones');
      if (response.data.result) {
        setZones(response.data.result);
      }
    } catch (error) {
      console.error('Failed to load zones', error);
    }
  };

  const openApproveModal = (domain: PendingDomain) => {
    setSelectedDomain(domain);
    setShowApproveModal(true);
    
    // Try to auto-select zone based on domain
    const domainParts = domain.domain.split('.');
    if (domainParts.length >= 2) {
      const mainDomain = domainParts.slice(-2).join('.');
      const matchingZone = zones.find(z => z.name === mainDomain);
      if (matchingZone) {
        setSelectedZone(matchingZone.id);
      }
    }
  };

  const handleApprove = async () => {
    if (!selectedDomain) return;
    
    setProcessing(selectedDomain.id);
    try {
      await axios.post(`/api/admin/domains/${selectedDomain.id}/approve`, {
        zoneId: selectedZone || undefined,
        recordType,
        recordContent,
      });
      setShowApproveModal(false);
      setSelectedDomain(null);
      await loadDomains();
    } catch (error: any) {
      console.error('Failed to approve domain', error);
      alert(error.response?.data?.error || 'Failed to approve domain');
    } finally {
      setProcessing(null);
    }
  };

  const handleQuickApprove = async (id: number) => {
    if (!confirm('Approve without creating DNS record?')) return;
    
    setProcessing(id);
    try {
      await axios.post(`/api/admin/domains/${id}/approve`, {});
      await loadDomains();
    } catch (error) {
      console.error('Failed to approve domain', error);
      alert('Failed to approve domain');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (id: number) => {
    if (!confirm('Are you sure you want to reject this domain application?')) return;
    
    setProcessing(id);
    try {
      await axios.post(`/api/admin/domains/${id}/reject`);
      await loadDomains();
    } catch (error) {
      console.error('Failed to reject domain', error);
      alert('Failed to reject domain');
    } finally {
      setProcessing(null);
    }
  };

  // Filter and paginate domains
  const filteredDomains = domains.filter(d => 
    d.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredDomains.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDomains = filteredDomains.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const columns = [
    { 
      key: 'domain', 
      title: 'Domain',
      render: (domain: string) => (
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
          </svg>
          <span className="font-semibold">{domain}</span>
        </div>
      )
    },
    { 
      key: 'username', 
      title: 'User',
      render: (username: string, row: PendingDomain) => (
        <div>
          <div className="font-semibold">{username}</div>
          <div className="text-xs text-base-content/60">{row.email}</div>
        </div>
      )
    },
    { 
      key: 'created_at', 
      title: 'Applied', 
      render: (date: string) => (
        <div className="text-sm">
          <div>{new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
          <div className="text-xs text-base-content/60">{new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
        </div>
      )
    },
    {
      key: 'id',
      title: 'Actions',
      render: (_: any, row: PendingDomain) => (
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="primary" 
            onClick={() => openApproveModal(row)}
            loading={processing === row.id}
            disabled={processing !== null}
            className="gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {t('admin.approve')}
          </Button>
          <Button 
            size="sm" 
            variant="error" 
            onClick={() => handleReject(row.id)}
            loading={processing === row.id}
            disabled={processing !== null}
            className="gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            {t('admin.reject')}
          </Button>
        </div>
      ),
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
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {t('admin.pendingDomains')}
          </h1>
          <p className="text-base-content/60 mt-2">Review and approve domain applications</p>
        </div>
        <button className="btn btn-primary gap-2 shadow-lg" onClick={loadDomains}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {domains.length === 0 ? (
        <Card className="text-center py-16 bg-gradient-to-br from-base-100 to-base-200">
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-success/10 rounded-full">
              <svg className="w-16 h-16 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">All caught up!</h3>
              <p className="text-base-content/60">No pending domain applications at the moment</p>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* Statistics Banner */}
          <Card className="bg-gradient-to-br from-warning/10 to-warning/5 border-2 border-warning/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-warning/20 rounded-xl">
                  <svg className="w-8 h-8 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-base-content/60">Pending Applications</p>
                  <p className="text-3xl font-bold text-warning">{domains.length}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-base-content/60">Showing</p>
                <p className="text-lg font-semibold">{filteredDomains.length} result{filteredDomains.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
          </Card>

          {/* Search and View Toggle */}
          <Card className="bg-gradient-to-br from-base-100 to-base-200">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full">
                <div className="relative">
                  <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-base-content/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search by domain, username, or email..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="input input-bordered w-full pl-12 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary transition-all"
                  />
                </div>
              </div>
              <div className="btn-group">
                <button
                  className={`btn ${viewMode === 'card' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setViewMode('card')}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  className={`btn ${viewMode === 'table' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setViewMode('table')}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
            </div>
          </Card>

          {/* No Results */}
          {filteredDomains.length === 0 ? (
            <Card className="text-center py-12">
              <div className="flex flex-col items-center gap-3">
                <svg className="w-12 h-12 text-base-content/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="text-lg text-base-content/60">No applications found matching your search</p>
              </div>
            </Card>
          ) : viewMode === 'card' ? (
            <>
              {/* Card View */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginatedDomains.map((domain) => (
                  <Card
                    key={domain.id}
                    hoverable
                    className="bg-gradient-to-br from-warning/5 to-warning/10 border-2 border-warning/20 transition-all hover:scale-105"
                  >
                    <div className="space-y-4">
                      {/* Domain Info */}
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <svg className="w-6 h-6 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                          </svg>
                          <h3 className="text-xl font-bold truncate">{domain.domain}</h3>
                        </div>
                        
                        {/* User Info */}
                        <div className="space-y-2 bg-base-100/50 rounded-lg p-3">
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-base-content/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span className="text-sm font-semibold">{domain.username}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-base-content/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span className="text-sm text-base-content/60 truncate">{domain.email}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-base-content/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="text-sm text-base-content/60">
                              {new Date(domain.created_at).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="primary"
                          className="flex-1 gap-2"
                          onClick={() => openApproveModal(domain)}
                          loading={processing === domain.id}
                          disabled={processing !== null}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="error"
                          className="gap-2"
                          onClick={() => handleReject(domain.id)}
                          loading={processing === domain.id}
                          disabled={processing !== null}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Reject
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <Card className="bg-gradient-to-br from-base-100 to-base-200">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-base-content/60">
                      Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredDomains.length)} of {filteredDomains.length} applications
                    </div>
                    <div className="btn-group">
                      <button
                        className="btn btn-sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          className={`btn btn-sm ${currentPage === page ? 'btn-primary' : ''}`}
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        className="btn btn-sm"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </Card>
              )}
            </>
          ) : (
            <>
              {/* Table View */}
              <Card noPadding className="overflow-hidden border-2 border-base-300">
                <div className="overflow-x-auto">
                  <Table columns={columns} data={paginatedDomains} hoverable />
                </div>
              </Card>

              {/* Pagination for Table */}
              {totalPages > 1 && (
                <Card className="bg-gradient-to-br from-base-100 to-base-200">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-base-content/60">
                      Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredDomains.length)} of {filteredDomains.length} applications
                    </div>
                    <div className="btn-group">
                      <button
                        className="btn btn-sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          className={`btn btn-sm ${currentPage === page ? 'btn-primary' : ''}`}
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        className="btn btn-sm"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </Card>
              )}
            </>
          )}
        </>
      )}

      {/* Approve Modal */}
      {showApproveModal && selectedDomain && (
        <div className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <h3 className="font-bold text-2xl mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Approve Domain Application
            </h3>
            
            <div className="space-y-4">
              <div className="alert alert-info">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current shrink-0 w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                <div>
                  <div className="font-semibold">Domain: {selectedDomain.domain}</div>
                  <div className="text-sm">User: {selectedDomain.username} ({selectedDomain.email})</div>
                </div>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Cloudflare Zone</span>
                </label>
                <select 
                  className="select select-bordered w-full" 
                  value={selectedZone}
                  onChange={(e) => setSelectedZone(e.target.value)}
                >
                  <option value="">Skip DNS creation</option>
                  {zones.map(zone => (
                    <option key={zone.id} value={zone.id}>{zone.name}</option>
                  ))}
                </select>
                <label className="label">
                  <span className="label-text-alt">Select a zone to automatically create DNS record</span>
                </label>
              </div>

              {selectedZone && (
                <>
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text font-semibold">Record Type</span>
                    </label>
                    <select 
                      className="select select-bordered w-full" 
                      value={recordType}
                      onChange={(e) => setRecordType(e.target.value)}
                    >
                      <option value="A">A (IPv4 Address)</option>
                      <option value="AAAA">AAAA (IPv6 Address)</option>
                      <option value="CNAME">CNAME (Canonical Name)</option>
                      <option value="TXT">TXT (Text Record)</option>
                    </select>
                  </div>

                  <div className="form-control">
                    <label className="label">
                      <span className="label-text font-semibold">Record Content</span>
                    </label>
                    <input 
                      type="text" 
                      className="input input-bordered w-full" 
                      value={recordContent}
                      onChange={(e) => setRecordContent(e.target.value)}
                      placeholder={recordType === 'A' ? '192.0.2.1' : recordType === 'CNAME' ? 'target.example.com' : 'Record content'}
                    />
                    <label className="label">
                      <span className="label-text-alt">
                        {recordType === 'A' && 'Enter IPv4 address'}
                        {recordType === 'AAAA' && 'Enter IPv6 address'}
                        {recordType === 'CNAME' && 'Enter target domain'}
                        {recordType === 'TXT' && 'Enter text content'}
                      </span>
                    </label>
                  </div>
                </>
              )}
            </div>

            <div className="modal-action">
              <button 
                className="btn btn-ghost" 
                onClick={() => {
                  setShowApproveModal(false);
                  setSelectedDomain(null);
                }}
                disabled={processing !== null}
              >
                Cancel
              </button>
              <button 
                className={`btn btn-primary gap-2 ${processing ? 'loading' : ''}`}
                onClick={handleApprove}
                disabled={processing !== null}
              >
                {!processing && (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
                Approve {selectedZone ? '& Create DNS' : 'Domain'}
              </button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => {
            if (processing === null) {
              setShowApproveModal(false);
              setSelectedDomain(null);
            }
          }}></div>
        </div>
      )}
    </div>
  );
};

export default PendingDomains;
