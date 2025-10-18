import { create } from 'zustand';
import { toast } from 'react-hot-toast';
import Api from '../lib/api';
import { useAuthStore } from './auth';

export const useAffiliateStore = create((set, get) => ({
  affiliates: [],
  loading: false,
  error: null,
  fetch: async () => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const data = await Api.listAffiliates(token);
      set({ affiliates: data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
      toast.error(err.message || 'Error al cargar afiliados');
    }
  },
  approve: async (id) => {
    // Optimista: actualiza localmente; integrar con API cuando esté disponible
    set((s) => ({ affiliates: s.affiliates.map((a) => (a._id === id || a.affiliateId === id) ? { ...a, status: 'approved' } : a) }))
    toast.success('Afiliado aprobado')
  },
  reject: async (id) => {
    set((s) => ({ affiliates: s.affiliates.map((a) => (a._id === id || a.affiliateId === id) ? { ...a, status: 'rejected' } : a) }))
    toast('Afiliado rechazado', { icon: '⚠️' })
  },
  create: async (payload) => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const data = await Api.createAffiliate(token, payload);
      set((s) => ({ affiliates: [data, ...s.affiliates], loading: false }));
      toast.success('Afiliado registrado');
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      toast.error(err.message || 'No se pudo registrar al afiliado');
      throw err;
    }
  },
}));

export default useAffiliateStore;