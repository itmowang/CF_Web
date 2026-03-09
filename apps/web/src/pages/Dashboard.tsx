import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card } from '@subdomain-manager/ui';

const Dashboard: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent mb-2">
            {t('admin.dashboard')}
          </h1>
          <p className="text-base-content/60 text-lg">Welcome back! Manage your subdomains</p>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/domains" className="group">
          <Card className="hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-primary/30 bg-gradient-to-br from-base-100 via-base-100 to-primary/5 h-full">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-4 bg-primary/10 rounded-2xl group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300 shadow-lg">
                    <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                    </svg>
                  </div>
                  <h2 className="text-3xl font-bold">{t('domain.myDomains')}</h2>
                </div>
                <p className="text-base-content/70 text-lg">View and manage all your registered subdomains</p>
              </div>
              <svg className="w-8 h-8 text-base-content/20 group-hover:text-primary group-hover:translate-x-2 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Card>
        </Link>

        <Link to="/domains/apply" className="group">
          <Card className="hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-secondary/30 bg-gradient-to-br from-base-100 via-base-100 to-secondary/5 h-full">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-4 bg-secondary/10 rounded-2xl group-hover:bg-secondary/20 group-hover:scale-110 transition-all duration-300 shadow-lg">
                    <svg className="w-8 h-8 text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <h2 className="text-3xl font-bold">{t('domain.applyDomain')}</h2>
                </div>
                <p className="text-base-content/70 text-lg">Request a new subdomain for your project</p>
              </div>
              <svg className="w-8 h-8 text-base-content/20 group-hover:text-secondary group-hover:translate-x-2 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Card>
        </Link>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stats shadow-2xl bg-gradient-to-br from-success/10 via-base-100 to-success/5 border-2 border-success/20 hover:border-success/40 transition-all hover:scale-105">
          <div className="stat py-6">
            <div className="stat-figure text-success">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="stat-title text-base font-semibold">Active Domains</div>
            <div className="stat-value text-success text-5xl">0</div>
            <div className="stat-desc text-base mt-2">Ready to use</div>
          </div>
        </div>

        <div className="stats shadow-2xl bg-gradient-to-br from-warning/10 via-base-100 to-warning/5 border-2 border-warning/20 hover:border-warning/40 transition-all hover:scale-105">
          <div className="stat py-6">
            <div className="stat-figure text-warning">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="stat-title text-base font-semibold">Pending</div>
            <div className="stat-value text-warning text-5xl">0</div>
            <div className="stat-desc text-base mt-2">Awaiting approval</div>
          </div>
        </div>

        <div className="stats shadow-2xl bg-gradient-to-br from-info/10 via-base-100 to-info/5 border-2 border-info/20 hover:border-info/40 transition-all hover:scale-105">
          <div className="stat py-6">
            <div className="stat-figure text-info">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="stat-title text-base font-semibold">Total Requests</div>
            <div className="stat-value text-info text-5xl">0</div>
            <div className="stat-desc text-base mt-2">All time</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
