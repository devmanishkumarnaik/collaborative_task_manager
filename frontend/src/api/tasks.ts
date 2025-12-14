import { apiClient } from '../lib/axios';
import { CreateTaskDto, UpdateTaskDto, TaskFilter, Task, DashboardData } from '../types';

export const tasksApi = {
  createTask: async (data: CreateTaskDto) => {
    const response = await apiClient.post('/tasks', data);
    return response.data;
  },

  getAllTasks: async (filters?: TaskFilter): Promise<{ success: boolean; data: { tasks: Task[] } }> => {
    const response = await apiClient.get('/tasks', { params: filters });
    return response.data;
  },

  getTaskById: async (id: string): Promise<{ success: boolean; data: { task: Task } }> => {
    const response = await apiClient.get(`/tasks/${id}`);
    return response.data;
  },

  getMyCreatedTasks: async (filters?: TaskFilter): Promise<{ success: boolean; data: { tasks: Task[] } }> => {
    const response = await apiClient.get('/tasks/created', { params: filters });
    return response.data;
  },

  getMyAssignedTasks: async (filters?: TaskFilter): Promise<{ success: boolean; data: { tasks: Task[] } }> => {
    const response = await apiClient.get('/tasks/assigned', { params: filters });
    return response.data;
  },

  getOverdueTasks: async (): Promise<{ success: boolean; data: { tasks: Task[] } }> => {
    const response = await apiClient.get('/tasks/overdue');
    return response.data;
  },

  getDashboard: async (): Promise<{ success: boolean; data: DashboardData }> => {
    const response = await apiClient.get('/tasks/dashboard');
    return response.data;
  },

  updateTask: async (id: string, data: UpdateTaskDto) => {
    const response = await apiClient.put(`/tasks/${id}`, data);
    return response.data;
  },

  deleteTask: async (id: string) => {
    console.log('API: Sending DELETE request for task:', id);
    const response = await apiClient.delete(`/tasks/${id}`);
    console.log('API: Delete response:', response.data);
    return response.data;
  },
};
