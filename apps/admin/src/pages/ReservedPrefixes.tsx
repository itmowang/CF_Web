import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import { Card, Button } from '@subdomain-manager/ui';

interface ReservedPrefix {
  id: number;
  prefix: string;
  reason: string;
  created_at: string;
}

const ReservedPrefixes: React.FC = () => {
  const [prefixes, setPrefixes] = useState<ReservedPrefix[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPrefix, setNewPrefix] = useState('');
  const [newReason, setNewReason] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    initializeTable();
  }, []);

  const initializeTable = async () => {
    try {
      setLoading(true);
      // 先尝试加载数据
      const response = await axios.get('/api/admin/reserved-prefixes');
      setPrefixes(response.data);
    } catch (err: any) {
      // 如果表不存在，自动创建
      if (err.response?.data?.details?.includes('no such table')) {
        console.log('Table does not exist, creating...');
        try {
          // 创建表
          await axios.post('/api/admin/create-reserved-prefixes-table');
          // 插入默认数据
          await axios.post('/api/admin/insert-default-reserved-prefixes');
          // 重新加载
          await loadPrefixes();
        } catch (createErr) {
          console.error('Failed to create table:', createErr);
          setError(t('reserved.tableCreationFailed'));
        }
      } else {
        console.error('Failed to load reserved prefixes:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  const loadPrefixes = async () => {
    try {
      const response = await axios.get('/api/admin/reserved-prefixes');
      setPrefixes(response.data);
    } catch (err) {
      console.error('Failed to load reserved prefixes:', err);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!newPrefix.trim()) {
      setError(t('reserved.prefixRequired'));
      return;
    }

    setAdding(true);
    try {
      await axios.post('/api/admin/reserved-prefixes', {
        prefix: newPrefix.toLowerCase().trim(),
        reason: newReason.trim()
      });
      setNewPrefix('');
      setNewReason('');
      await loadPrefixes();
    } catch (err: any) {
      setError(err.response?.data?.error || t('messages.saveFailed'));
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t('reserved.deleteConfirm'))) {
      return;
    }

    try {
      await axios.delete(`/api/admin/reserved-prefixes/${id}`);
      await loadPrefixes();
    } catch (err) {
      console.error('Failed to delete prefix:', err);
      alert(t('messages.deleteFailed'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('reserved.title')}</h1>
        <p className="text-base-content/60 mt-2">{t('reserved.description')}</p>
      </div>

      <Card>
        <h2 className="text-xl font-bold mb-4">{t('reserved.addNew')}</h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">{t('reserved.prefix')}</span>
              </label>
              <input
                type="text"
                value={newPrefix}
                onChange={(e) => setNewPrefix(e.target.value.toLowerCase().replace(/[^a-z0-9-@]/g, ''))}
                placeholder="www"
                className="input input-bordered w-full"
                disabled={adding}
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text font-semibold">{t('reserved.reason')}</span>
              </label>
              <input
                type="text"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder={t('reserved.reasonPlaceholder')}
                className="input input-bordered w-full"
                disabled={adding}
              />
            </div>
          </div>
          
          {error && (
            <div className="alert alert-error">
              <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" loading={adding} disabled={!newPrefix.trim()}>
            {t('reserved.add')}
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-xl font-bold mb-4">{t('reserved.list')}</h2>
        
        {loading ? (
          <div className="flex justify-center py-8">
            <span className="loading loading-spinner loading-lg"></span>
          </div>
        ) : prefixes.length === 0 ? (
          <div className="text-center py-8 text-base-content/60">
            {t('reserved.empty')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr>
                  <th>{t('reserved.prefix')}</th>
                  <th>{t('reserved.reason')}</th>
                  <th>{t('reserved.createdAt')}</th>
                  <th>{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {prefixes.map((prefix) => (
                  <tr key={prefix.id}>
                    <td>
                      <code className="bg-base-200 px-2 py-1 rounded font-mono font-bold">
                        {prefix.prefix}
                      </code>
                    </td>
                    <td>{prefix.reason || '-'}</td>
                    <td>{new Date(prefix.created_at).toLocaleString()}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(prefix.id)}
                        className="btn btn-sm btn-error"
                      >
                        {t('common.delete')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ReservedPrefixes;
