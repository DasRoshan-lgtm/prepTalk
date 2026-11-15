import { create } from 'zustand';
import axiosClient from '../api/axiosClient';

const savedUser = localStorage.getItem('preptalk_user');
const savedToken = localStorage.getItem('preptalk_token');

export const useAuthStore = create((set, get) => ({
  user: savedUser ? JSON.parse(savedUser) : null,
  token: savedToken || null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axiosClient.post('/auth/login', { email: email.trim(), password });
      const { token, user } = res.data;

      localStorage.setItem('preptalk_token', token);
      localStorage.setItem('preptalk_user', JSON.stringify(user));

      set({ token, user, isLoading: false, error: null });
      return true;
    } catch (err) {
      let msg = err.response?.data?.error || err.response?.data?.message;
      if (!msg) {
        if (err.code === 'ERR_NETWORK' || !err.response) {
          msg = 'Unable to reach backend server. Please verify backend is running on http://localhost:5000.';
        } else {
          msg = 'Login failed. Please verify credentials.';
        }
      }
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  register: async (name, email, password, role = 'student', studentClass = 'MCA') => {
    set({ isLoading: true, error: null });
    try {
      const res = await axiosClient.post('/auth/register', {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role: role.toLowerCase(),
        studentClass: studentClass || 'MCA'
      });
      const { token, user } = res.data;

      localStorage.setItem('preptalk_token', token);
      localStorage.setItem('preptalk_user', JSON.stringify(user));

      set({ token, user, isLoading: false, error: null });
      return true;
    } catch (err) {
      let msg = err.response?.data?.error || err.response?.data?.message;
      if (!msg) {
        if (err.code === 'ERR_NETWORK' || !err.response) {
          msg = 'Unable to reach backend server. Please verify backend is running on http://localhost:5000.';
        } else {
          msg = 'Registration failed. Please check your information.';
        }
      }
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  fetchProfile: async () => {
    try {
      const res = await axiosClient.get('/auth/me');
      if (res.data?.user) {
        localStorage.setItem('preptalk_user', JSON.stringify(res.data.user));
        set({ user: res.data.user });
      }
    } catch (err) {
      console.error('Failed to fetch profile', err);
    }
  },

  updateProfile: async (payload) => {
    try {
      const res = await axiosClient.patch('/auth/me', payload);
      if (res.data?.user) {
        localStorage.setItem('preptalk_user', JSON.stringify(res.data.user));
        set({ user: res.data.user });
      }
      return true;
    } catch (err) {
      console.error('Failed to update profile', err);
      return false;
    }
  },


  updateUserGamification: (xpDelta, streak) => {
    const current = get().user;
    if (!current) return;

    const updated = {
      ...current,
      gamification: {
        ...current.gamification,
        xp: (current.gamification?.xp || 0) + xpDelta,
        currentStreak: streak !== undefined ? streak : current.gamification?.currentStreak || 0
      }
    };
    localStorage.setItem('preptalk_user', JSON.stringify(updated));
    set({ user: updated });
  },

  loadUser: async () => {
    const token = localStorage.getItem('preptalk_token');
    const userStr = localStorage.getItem('preptalk_user');
    if (!token) {
      set({ isLoading: false });
      return;
    }
    try {
      const user = userStr ? JSON.parse(userStr) : null;
      set({ token, user, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('preptalk_token');
    localStorage.removeItem('preptalk_user');
    set({ user: null, token: null, error: null });
  }
}));
