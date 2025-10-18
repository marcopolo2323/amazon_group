import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toast } from 'react-hot-toast';
import Api from '../lib/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,
      error: null,

      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const data = await Api.login(email, password);
          set({ user: data.user, token: data.token, loading: false });
          toast.success('Inicio de sesión correcto');
          return data;
        } catch (err) {
          set({ error: err.message, loading: false });
          toast.error(err.message || 'Error al iniciar sesión');
          throw err;
        }
      },

      googleLogin: async (idToken) => {
        set({ loading: true, error: null });
        try {
          const data = await Api.googleLogin(idToken);
          set({ user: data.user, token: data.token, loading: false });
          toast.success('Inicio de sesión con Google correcto');
          return data;
        } catch (err) {
          set({ error: err.message, loading: false });
          toast.error(err.message || 'Error al iniciar con Google');
          throw err;
        }
      },

      register: async (payload) => {
        set({ loading: true, error: null });
        try {
          const data = await Api.register(payload);
          toast.success('Registro exitoso');
          set({ loading: false });
          return data;
        } catch (err) {
          set({ error: err.message, loading: false });
          toast.error(err.message || 'Error en el registro');
          throw err;
        }
      },

      logout: () => {
        set({ user: null, token: null });
        toast('Has salido de tu cuenta');
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);

export default useAuthStore;