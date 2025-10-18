import { create } from 'zustand';
import { toast } from 'react-hot-toast';
import Api from '../lib/api';
import { useAuthStore } from './auth';

export const useOrderStore = create((set, get) => ({
  orders: [],
  loading: false,
  error: null,
  fetch: async () => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const data = await Api.listOrders(token);
      set({ orders: data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
      toast.error(err.message || 'Error al cargar pedidos');
    }
  },
  create: async (payload) => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const data = await Api.createOrder(token, payload);
      set((s) => ({ orders: [data, ...s.orders], loading: false }));
      toast.success('Pedido creado');
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      toast.error(err.message || 'No se pudo crear el pedido');
      throw err;
    }
  },
}));

export default useOrderStore;