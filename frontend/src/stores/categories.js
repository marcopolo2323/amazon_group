import { create } from 'zustand';
import { toast } from 'react-hot-toast';
import Api from '../lib/api';
import { useAuthStore } from './auth';

export const useCategoryStore = create((set, get) => ({
  categories: [],
  loading: false,
  error: null,
  fetch: async () => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const data = await Api.listCategories(token);
      set({ categories: data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
      toast.error(err.message || 'Error al cargar categorías');
    }
  },
}));

export default useCategoryStore;