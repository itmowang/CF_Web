import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Card, Table, Button, Badge } from '@subdomain-manager/ui';

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  created_at: string;
}

const Users: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<number | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await axios.get('/api/admin/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to load users', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginAs = async (id: number, username: string) => {
    if (!confirm(`Login as ${username}? You will be redirected to the user dashboard.`)) return;
    
    setProcessing(id);
    try {
      const response = await axios.post(`/api/admin/users/${id}/login-as`);
      const { token } = response.data;
      localStorage.setItem('token', token);
      window.open('http://localhost:5173/dashboard', '_blank');
    } catch (error) {
      console.error('Failed to login as user', error);
      alert('Failed to login as user');
    } finally {
      setProcessing(null);
    }
  };

  const columns = [
    { 
      key: 'username', 
      title: t('auth.username'),
      width: '30%',
      render: (username: string, row: User) => (
        <div className="flex items-center gap-4">
          <div className="avatar placeholder">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary shadow-lg ring-2 ring-base-300">
              <span className="text-white font-bold text-lg">{username[0].toUpperCase()}</span>
            </div>
          </div>
          <div>
            <div className="font-bold text-base">{username}</div>
            <div className="text-sm text-base-content/60">ID: #{row.id}</div>
          </div>
        </div>
      )
    },
    { 
      key: 'email', 
      title: t('auth.email'),
      width: '30%',
      render: (email: string) => (
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="font-medium">{email}</span>
        </div>
      )
    },
    {
      key: 'role',
      title: 'Role',
      width: '15%',
      align: 'center' as const,
      render: (role: string) => (
        <div className="flex justify-center">
          <Badge 
            variant={role === 'admin' ? 'primary' : 'secondary'} 
            className="gap-2 px-4 py-2 font-semibold"
          >
            {role === 'admin' && (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            )}
            {role.toUpperCase()}
          </Badge>
        </div>
      ),
    },
    { 
      key: 'created_at', 
      title: 'Joined', 
      width: '15%',
      render: (date: string) => (
        <div>
          <div className="font-medium">{new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
          <div className="text-xs text-base-content/50">{new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
        </div>
      )
    },
    {
      key: 'id',
      title: 'Actions',
      width: '10%',
      align: 'right' as const,
      render: (_: any, row: User) => (
        <div className="flex justify-end">
          <Button 
            size="sm" 
            onClick={() => handleLoginAs(row.id, row.username)}
            loading={processing === row.id}
            disabled={processing !== null || row.role === 'admin'}
            className="gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
            {t('admin.loginAs')}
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

  const adminCount = users.filter(u => u.role === 'admin').length;
  const userCount = users.filter(u => u.role === 'user').length;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {t('admin.users')}
          </h1>
          <p className="text-base-content/60 mt-2">Manage user accounts and permissions</p>
        </div>
        <button className="btn btn-primary btn-sm gap-2" onClick={loadUsers}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stats shadow-lg bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
          <div className="stat">
            <div className="stat-figure text-primary">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div className="stat-title">Total Users</div>
            <div className="stat-value text-primary">{users.length}</div>
            <div className="stat-desc">Registered accounts</div>
          </div>
        </div>

        <div className="stats shadow-lg bg-gradient-to-br from-secondary/10 to-secondary/5 border border-secondary/20">
          <div className="stat">
            <div className="stat-figure text-secondary">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div className="stat-title">Regular Users</div>
            <div className="stat-value text-secondary">{userCount}</div>
            <div className="stat-desc">Standard accounts</div>
          </div>
        </div>

        <div className="stats shadow-lg bg-gradient-to-br from-warning/10 to-warning/5 border border-warning/20">
          <div className="stat">
            <div className="stat-figure text-warning">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div className="stat-title">Administrators</div>
            <div className="stat-value text-warning">{adminCount}</div>
            <div className="stat-desc">Admin accounts</div>
          </div>
        </div>
      </div>

      <Card noPadding className="overflow-hidden border-2 border-base-300 shadow-2xl">
        <div className="overflow-x-auto">
          <Table columns={columns} data={users} hoverable striped={false} />
        </div>
      </Card>

      {/* Info */}
      <Card className="border border-info/20 bg-gradient-to-br from-info/5 to-info/10">
        <div className="flex items-start gap-3">
          <svg className="w-6 h-6 text-info flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-sm text-base-content/70">
            <div className="font-semibold mb-2">About "Login As" Feature</div>
            <p>The "Login As" feature allows administrators to impersonate users for support and troubleshooting purposes. When you click this button, a new tab will open with the user's session. Admin accounts cannot be impersonated for security reasons.</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Users;
