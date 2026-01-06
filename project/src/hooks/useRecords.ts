import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { RecordWithCategory } from '../types';

export function useRecords() {
  const [records, setRecords] = useState<RecordWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('records')
        .select(`
          *,
          category:categories(*)
        `)
        .order('date', { ascending: false });

      if (error) throw error;
      setRecords(data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const addRecord = async (record: Omit<RecordWithCategory, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'category'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('records')
        .insert([{ ...record, user_id: user.id }]);

      if (error) throw error;
      await fetchRecords();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to add record' };
    }
  };

  const updateRecord = async (id: string, updates: Partial<RecordWithCategory>) => {
    try {
      const { error } = await supabase
        .from('records')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      await fetchRecords();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to update record' };
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      const { error } = await supabase
        .from('records')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchRecords();
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Failed to delete record' };
    }
  };

  return {
    records,
    loading,
    error,
    addRecord,
    updateRecord,
    deleteRecord,
    refetch: fetchRecords,
  };
}
