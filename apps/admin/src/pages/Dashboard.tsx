import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Card } from '@subdomain-manager/ui';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({ users: 0, domains: 0, pending: 0 });
  const { t } = useTranslation();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await axios.get('/api/admin/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load stats', error);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-error via-warning to-accent bg-clip-text text-transparent mb-2">
            {t('admin.dashboard')}
          </h1>
          <p className="text-base-content/60 text-lg">Overview of your subdomain management system</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-primary/10 via-base-100 to-primary/5 border-2 border-primary/20 hover:border-primary/40 transition-all">
          <div className="flex items-center justify-between p-6">
            <div className="flex-1">
              <div className="text-sm font-medium text-base-content/60 mb-2 uppercase tracking-wide">{t('admin.totalUsers')}</div>
              <div className="text-5xl font-bold text-primary mb-3">{stats.users}</div>
              <div className="text-sm text-base-content/50">Registered accounts</div>
            </div>
            <div className="p-5 bg-primary/20">
              <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/10 via-base-100 to-secondary/5 border-2 border-secondary/20 hover:border-secondary/40 transition-all">
          <div className="flex items-center justify-between p-6">
            <div className="flex-1">
              <div className="text-sm font-medium text-base-content/60 mb-2 uppercase tracking-wide">{t('admin.totalDomains')}</div>
              <div className="text-5xl font-bold text-secondary mb-3">{stats.domains}</div>
              <div className="text-sm text-base-content/50">Total subdomains</div>
            </div>
            <div className="p-5 bg-secondary/20">
              <svg className="w-12 h-12 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-warning/10 via-base-100 to-warning/5 border-2 border-warning/20 hover:border-warning/40 transition-all">
          <div className="flex items-center justify-between p-6">
            <div className="flex-1">
              <div className="text-sm font-medium text-base-content/60 mb-2 uppercase tracking-wide">{t('admin.pendingCount')}</div>
              <div className="text-5xl font-bold text-warning mb-3">{stats.pending}</div>
              <div className="text-sm text-base-content/50">Awaiting review</div>
            </div>
            <div className="p-5 bg-warning/20">
              <svg className="w-12 h-12 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Stats and Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-2 border-base-300">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <div className="p-2 bg-primary/10">
              <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            Quick Stats
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-success/10 to-transparent border border-success/20">
              <span className="text-base font-medium">Approval Rate</span>
              <span className="font-bold text-xl text-success">
                {stats.domains > 0 ? Math.round(((stats.domains - stats.pending) / stats.domains) * 100) : 0}%
              </span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-primary/10 to-transparent border border-primary/20">
              <span className="text-base font-medium">Active Users</span>
              <span className="font-bold text-xl text-primary">{stats.users}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gradient-to-r from-secondary/10 to-transparent border border-secondary/20">
              <span className="text-base font-medium">Domains per User</span>
              <span className="font-bold text-xl text-secondary">
                {stats.users > 0 ? (stats.domains / stats.users).toFixed(1) : 0}
              </span>
            </div>
          </div>
        </Card>

        <Card className="border-2 border-base-300">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <div className="p-2 bg-secondary/10">
              <svg className="w-6 h-6 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            Quick Actions
          </h2>
          <div className="space-y-4">
            <Link to="/domains/pending" className="btn btn-outline btn-primary w-full justify-start gap-3 h-auto py-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <div className="flex-1 text-left">
                <div className="font-semibold">Review Pending Domains</div>
                {stats.pending > 0 && (
                  <div className="text-xs opacity-70">{stats.pending} waiting for approval</div>
                )}
              </div>
              {stats.pending > 0 && (
                <span className="badge badge-warning badge-lg">{stats.pending}</span>
              )}
            </Link>
            <Link to="/users" className="btn btn-outline btn-secondary w-full justify-start gap-3 h-auto py-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <div className="flex-1 text-left">
                <div className="font-semibold">Manage Users</div>
                <div className="text-xs opacity-70">{stats.users} registered users</div>
              </div>
            </Link>
            <Link to="/cloudflare" className="btn btn-outline btn-accent w-full justify-start gap-3 h-auto py-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <div className="flex-1 text-left">
                <div className="font-semibold">Cloudflare Settings</div>
                <div className="text-xs opacity-70">Configure DNS integration</div>
              </div>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
