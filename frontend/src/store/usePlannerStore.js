import { create } from 'zustand';
import axiosClient from '../api/axiosClient';
import { useAuthStore } from './useAuthStore';

export const usePlannerStore = create((set, get) => ({
  todayTasks: [],
  planner: null,
  syllabus: null,
  isLoading: false,
  isRescheduling: false,
  error: null,
  toastMessage: null,

  setToast: (msg) => {
    set({ toastMessage: msg });
    setTimeout(() => set({ toastMessage: null }), 4000);
  },

  uploadSyllabus: async (file) => {
    set({ isLoading: true, error: null });
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await axiosClient.post('/syllabus/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      set({ syllabus: res.data.syllabus, isLoading: false });
      get().setToast('Syllabus successfully extracted with Gemini AI!');
      return res.data.syllabus;
    } catch (err) {
      const msg = err.response?.data?.error || 'Syllabus upload and parsing failed.';
      set({ error: msg, isLoading: false });
      return null;
    }
  },

  generateSchedule: async (syllabusId, startDate, targetExamDate) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axiosClient.post('/planner/generate', {
        syllabusId,
        startDate,
        targetExamDate
      });
      set({ planner: res.data.planner });
      await get().fetchTodayTasks();
      set({ isLoading: false });
      get().setToast('Daily study schedule generated successfully!');
      return true;
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to generate study schedule.';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  fetchTodayTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await axiosClient.get('/planner/today');
      set({ todayTasks: res.data.tasks || [], isLoading: false });
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to load today tasks.';
      set({ error: msg, isLoading: false });
    }
  },

  fetchFullPlanner: async () => {
    try {
      const res = await axiosClient.get('/planner');
      set({ planner: res.data.planner });
    } catch (err) {
      console.error('Failed to load full planner', err);
    }
  },

  toggleTask: async (taskId) => {
    const previousTasks = get().todayTasks;
    const task = previousTasks.find(t => (t._id === taskId || t.taskId === taskId));
    const isNowCompleted = task ? !task.completed : true;

    // 1. Instant Optimistic UI Update
    set({
      todayTasks: previousTasks.map(t =>
        (t._id === taskId || t.taskId === taskId)
          ? { ...t, completed: isNowCompleted }
          : t
      )
    });

    try {
      const res = await axiosClient.patch('/planner/toggle-task', { taskId });

      // Update XP in auth store
      if (res.data?.userXp !== undefined) {
        useAuthStore.getState().updateUserGamification(isNowCompleted ? 50 : -50, res.data.currentStreak);
      }

      get().setToast(isNowCompleted ? '🎉 Topic completed! +50 XP Earned!' : 'Topic marked as pending.');
    } catch (err) {
      // Revert on failure
      set({ todayTasks: previousTasks });
      get().setToast('Network error: Failed to update topic on server.');
    }
  },

  rescheduleTasks: async () => {
    set({ isRescheduling: true });
    try {
      const res = await axiosClient.post('/planner/reschedule');
      await get().fetchTodayTasks();
      await get().fetchFullPlanner();
      set({ isRescheduling: false });
      get().setToast(res.data?.message || 'Schedule updated! Overdue tasks redistributed.');
      return true;
    } catch (err) {
      const msg = err.response?.data?.error || 'Rescheduling failed.';
      set({ error: msg, isRescheduling: false });
      return false;
    }
  }
}));
