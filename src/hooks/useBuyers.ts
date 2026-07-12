import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export interface Buyer {
  id: string;
  name: string;
  whatsapp_number: string;
  created_at: string;
}

export const useBuyers = () => {
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBuyers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('buyers')
        .select('*')
        .order('name', { ascending: true });

      if (fetchError) {
        if (fetchError.code === 'PGRST116' || fetchError.message.includes('not found')) {
          setBuyers([]);
          return;
        }
        throw fetchError;
      }

      setBuyers(data || []);
    } catch (err: any) {
      console.error("Error fetching buyers:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const addBuyer = async (name: string, whatsapp_number: string) => {
    try {
      const { data, error } = await supabase
        .from('buyers')
        .insert([{ name, whatsapp_number }])
        .select()
        .single();

      if (error) throw error;
      
      setBuyers(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
      toast.success(`Buyer ${name} added successfully!`);
      return data;
    } catch (err: any) {
      console.error("Error adding buyer:", err.message);
      toast.error("Failed to add buyer", { description: err.message });
      return null;
    }
  };

  const deleteBuyer = async (id: string) => {
    try {
      const { error } = await supabase
        .from('buyers')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setBuyers(prev => prev.filter(b => b.id !== id));
      toast.success("Buyer removed successfully.");
    } catch (err: any) {
      console.error("Error deleting buyer:", err.message);
      toast.error("Failed to delete buyer", { description: err.message });
    }
  };

  useEffect(() => {
    fetchBuyers();
  }, [fetchBuyers]);

  return { buyers, loading, error, refreshBuyers: fetchBuyers, addBuyer, deleteBuyer };
};