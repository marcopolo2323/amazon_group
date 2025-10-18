import { create } from 'zustand';
import { toast } from 'react-hot-toast';
import Api from '../lib/api';
import { useAuthStore } from './auth';

export const useServiceStore = create((set, get) => ({
  services: [],
  loading: false,
  error: null,
  fetch: async () => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const data = await Api.listServices(token);
      set({ services: data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
      toast.error(err.message || 'Error al cargar servicios');
    }
  },
  add: async (payload) => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const data = await Api.createService(token, payload);
      set((s) => ({ services: [data, ...s.services], loading: false }));
      toast.success('Servicio creado');
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      toast.error(err.message || 'No se pudo crear el servicio');
      throw err;
    }
  },
}));

export default useServiceStore;