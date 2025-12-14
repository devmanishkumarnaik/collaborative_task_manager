import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksApi } from '../api/tasks';
import type { CreateTaskDto, UpdateTaskDto, TaskFilter } from '../types';
import { useSocket } from '../contexts/SocketContext';

export const useTasks = (filters?: TaskFilter) => {
  return useQuery({
    queryKey: ['tasks', filters],
    queryFn: async () => {
      console.log('Fetching all tasks with filters:', filters);
      const result = await tasksApi.getAllTasks(filters);
      console.log('Tasks fetched:', result.data.tasks.length, 'tasks');
      return result;
    },
  });
};

export const useTask = (id: string) => {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => tasksApi.getTaskById(id),
    enabled: !!id,
  });
};

export const useMyCreatedTasks = (filters?: TaskFilter) => {
  return useQuery({
    queryKey: ['my-created-tasks', filters],
    queryFn: () => tasksApi.getMyCreatedTasks(filters),
  });
};

export const useMyAssignedTasks = (filters?: TaskFilter) => {
  return useQuery({
    queryKey: ['my-assigned-tasks', filters],
    queryFn: () => tasksApi.getMyAssignedTasks(filters),
  });
};

export const useDashboard = () => {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => tasksApi.getDashboard(),
  });
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();
  const { socket } = useSocket();

  return useMutation({

    mutationFn: (data: CreateTaskDto) => {
      console.log('Creating task mutation:', data);
      return tasksApi.createTask(data);
    },
    onSuccess: (response) => {
      console.log('Create task success, invalidating queries');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['my-created-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      
      // Emit socket event for real-time updates
      if (socket && socket.connected) {
        console.log('Emitting task:created event');
        socket.emit('task:created', { task: response.data.task });
      } else {
        console.warn('Socket not connected, cannot emit task:created event');
      }
    },
    onError: (error) => {
      console.error('Create task mutation error:', error);
    },
  });
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  const { socket } = useSocket();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskDto }) => {
      console.log('Updating task mutation:', { id, data });
      return tasksApi.updateTask(id, data);
    },
    onSuccess: (response, variables) => {
      console.log('Update task success, invalidating queries');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['my-created-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['my-assigned-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });

      // Emit socket event for real-time updates
      if (socket && socket.connected) {
        console.log('Emitting task:updated event');
        socket.emit('task:updated', {
          task: response.data.task,
          assignmentChanged: response.data.assignmentChanged,
          newAssignee: response.data.newAssignee,
        });
      } else {
        console.warn('Socket not connected, cannot emit task:updated event');
      }
    },
    onError: (error) => {
      console.error('Update task mutation error:', error);
    },
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  const { socket } = useSocket();

  return useMutation({
    mutationFn: (id: string) => {
      console.log('Deleting task mutation:', id);
      return tasksApi.deleteTask(id);
    },
    onSuccess: async (_, taskId) => {
      console.log('Delete task success, removing from cache and refetching queries');
      
      // Remove the specific task from cache immediately
      queryClient.removeQueries({ queryKey: ['task', taskId] });
      
      // Refetch all task lists immediately (don't just invalidate)
      await Promise.all([
        queryClient.refetchQueries({ queryKey: ['tasks'] }),
        queryClient.refetchQueries({ queryKey: ['my-created-tasks'] }),
        queryClient.refetchQueries({ queryKey: ['my-assigned-tasks'] }),
        queryClient.refetchQueries({ queryKey: ['dashboard'] }),
      ]);
      
      console.log('All queries refetched after deletion');

      // Emit socket event for real-time updates
      if (socket && socket.connected) {
        console.log('Emitting task:deleted event');
        socket.emit('task:deleted', { taskId });
      } else {
        console.warn('Socket not connected, cannot emit task:deleted event');
      }
    },
    onError: (error) => {
      console.error('Delete task mutation error:', error);
    },
  });
};
