import axios from 'axios';

// Configure axios instance for your backend
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Types based on your FastAPI backend
export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface Habit {
  id: number;
  title: string;
  description?: string;
  category_id: number;
  category?: Category;
  frequency: 'daily' | 'weekly';
  start_date: string;
  is_completed?: boolean;
  current_streak: number;
  longest_streak: number;
  completion_percentage: number;
  created_at: string;
  updated_at: string;
}

export interface HabitCompletion {
  id: number;
  habit_id: number;
  date: string;
  status: boolean;
}

export interface CreateHabitData {
  title: string;
  description?: string;
  category_id: number;
  frequency: 'daily' | 'weekly';
  start_date: string;
}

export interface CreateCategoryData {
  name?: string;
}

export interface UpdateHabitData extends Partial<CreateHabitData> {
  id: number;
}

export interface HabitAnalytics {
  habit_id: number;
  current_streak: number;
  longest_streak: number;
  completion_percentage: number;
}

export interface CreateCompletionData {
  habit_id: number;
  date: string;
  status: boolean;
}

// API Functions
export const habitApi = {
  // Categories
  getCategories: async (): Promise<Category[]> => {
    try {
      const response = await api.get('/categories/');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch categories, using mock data:', error);
      return [
        { id: 1, name: 'Health', description: 'Health and fitness habits' },
        { id: 2, name: 'Learning', description: 'Learning and skill development' },
        { id: 3, name: 'Productivity', description: 'Work and productivity habits' },
        { id: 4, name: 'Mindfulness', description: 'Mental health and mindfulness' },
        { id: 5, name: 'Social', description: 'Social and relationship habits' }
      ];
    }
  },

  // Habits CRUD
  getHabits: async (filters?: { category_id?: number; status?: string }): Promise<Habit[]> => {
    try {
      const params = new URLSearchParams();
      if (filters?.category_id) params.append('category_id', filters.category_id.toString());
      if (filters?.status) params.append('status', filters.status);
      
      const response = await api.get(`/habits/?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch habits, using mock data:', error);
      return [];
    }
  },

  getHabit: async (id: number): Promise<Habit> => {
    try {
      const response = await api.get(`/habits/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch habit, using mock data:', error);
      throw error;
    }
  },

  createHabit: async (data: CreateHabitData): Promise<Habit> => {
    const response = await api.post('/habits/', data);
    return response.data;
  },

  createCategory: async (data: CreateCategoryData): Promise<Category> => {
    const response = await api.post('/categories/', data);
    return response.data;
  },

  updateHabit: async (data: UpdateHabitData): Promise<Habit> => {
    const { id, ...updateData } = data;
    const response = await api.put(`/habits/${id}`, updateData);
    return response.data;
  },

  deleteHabit: async (id: number): Promise<void> => {
    await api.delete(`/habits/${id}`);
  },

  // Habit Completions
  markComplete: async (data: CreateCompletionData): Promise<HabitCompletion> => {
    const response = await api.post('/completions/', data);
    return response.data;
  },

  getCompletions: async (habitId: number, startDate?: string, endDate?: string): Promise<HabitCompletion[]> => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('start', startDate);
      if (endDate) params.append('end', endDate);
      
      const response = await api.get(`/completions/${habitId}?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch completions:', error);
      return [];
    }
  },

  // Analytics
  getHabitAnalytics: async (habitId: number, startDate?: string, endDate?: string): Promise<HabitAnalytics> => {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('start', startDate);
      if (endDate) params.append('end', endDate);
      
      const response = await api.get(`/analytics/habit/${habitId}?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      return {
        habit_id: habitId,
        current_streak: 0,
        longest_streak: 0,
        completion_percentage: 0
      };
    }
  },

  // Search
  searchHabits: async (query: string): Promise<Habit[]> => {
    try {
      const response = await api.get(`/habits/search?q=${encodeURIComponent(query)}`);
      return response.data;
    } catch (error) {
      console.error('Failed to search habits:', error);
      return [];
    }
  },
};

export default api;