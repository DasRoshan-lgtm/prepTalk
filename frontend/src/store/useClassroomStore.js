import { create } from 'zustand';
import axiosClient from '../api/axiosClient';

export const useClassroomStore = create((set, get) => ({
  classroomData: null,
  myClassrooms: [],
  activeClassroom: null,
  classroom: null,
  materials: [],
  homework: [],
  isLoading: false,
  error: null,
  message: null,

  fetchClassroom: async () => {
    set({ isLoading: true, error: null });
    try {
      await get().fetchMetrics();
      await get().fetchMyClassrooms();
      const current = get().activeClassroom || get().myClassrooms[0] || (get().classroomData ? {
        _id: get().classroomData.classroomId,
        classroomName: get().classroomData.classroomName,
        joinCode: get().classroomData.joinCode,
        subject: get().classroomData.subject
      } : null);

      set({
        classroom: current,
        materials: get().classroomData?.materials || [],
        homework: get().classroomData?.homework || [],
        isLoading: false
      });
      return current;
    } catch (err) {
      set({ isLoading: false });
      return null;
    }
  },

  fetchMaterials: async () => {
    try {
      const cId = get().classroom?._id || get().classroomData?.classroomId;
      await get().fetchMetrics(cId);
      set({
        materials: get().classroomData?.materials || [],
        homework: get().classroomData?.homework || []
      });
    } catch (err) {
      console.error(err);
    }
  },

  fetchMetrics: async (classroomId = null) => {
    set({ isLoading: true, error: null });
    try {
      const url = classroomId ? `/classroom/metrics?classroomId=${classroomId}` : '/classroom/metrics';
      const res = await axiosClient.get(url);
      set({
        classroomData: res.data,
        materials: res.data.materials || [],
        homework: res.data.homework || [],
        isLoading: false
      });
    } catch (err) {
      set({ error: err.response?.data?.error || 'Failed to load classroom metrics', isLoading: false });
    }
  },

  fetchMyClassrooms: async () => {
    try {
      const res = await axiosClient.get('/classroom/my-classrooms');
      set({ myClassrooms: res.data.classrooms || [] });
      if (res.data.classrooms?.length > 0 && !get().activeClassroom) {
        set({ activeClassroom: res.data.classrooms[0] });
      }
    } catch (err) {
      console.error('Failed to load classrooms', err);
    }
  },

  createClassroom: async (name, subject, targetClass = 'MCA') => {
    set({ isLoading: true, error: null });
    try {
      const res = await axiosClient.post('/classroom/create', { name, subject, targetClass });
      await get().fetchMetrics();
      await get().fetchMyClassrooms();
      set({ isLoading: false, message: `Classroom created! Join code: ${res.data.classroom?.joinCode}` });
      return res.data.classroom;
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to create classroom';
      set({ error: msg, isLoading: false });
      return null;
    }
  },

  joinClassroom: async (joinCode) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axiosClient.post('/auth/join-classroom', { joinCode });
      await get().fetchMyClassrooms();
      set({ isLoading: false, message: res.data.message });
      return true;
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to join classroom. Invalid code.';
      set({ error: msg, isLoading: false });
      return false;
    }
  },

  addMaterial: async (classroomId, title, fileType = 'PDF', description = '') => {
    try {
      const res = await axiosClient.post('/classroom/add-material', {
        classroomId,
        title,
        fileType,
        description
      });
      await get().fetchMetrics(classroomId);
      return res.data.materials;
    } catch (err) {
      console.error(err);
      return null;
    }
  },

  addHomework: async (classroomId, title, dueDate = '', instructions = '', questions = [], attachmentUrl = '', attachmentName = '') => {
    try {
      const res = await axiosClient.post('/classroom/add-homework', {
        classroomId,
        title,
        dueDate,
        instructions,
        questions,
        attachmentUrl,
        attachmentName
      });
      await get().fetchMetrics(classroomId);
      return res.data.homework;
    } catch (err) {
      console.error(err);
      return null;
    }
  }
}));
