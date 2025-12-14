import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from '../contexts/SocketContext';

export const useRealtimeTasks = () => {
  const queryClient = useQueryClient();
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    if (!socket || !isConnected) {
      console.log('Real-time tasks: Socket not connected');
      return;
    }

    console.log('Real-time tasks: Setting up socket listeners');

    // Listen for task created events
    socket.on('task:created', () => {
      console.log('Real-time: Task created, refreshing queries');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    });

    // Listen for task updated events
    socket.on('task:updated', () => {
      console.log('Real-time: Task updated, refreshing queries');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['my-created-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['my-assigned-tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    });

    // Listen for task deleted events
    socket.on('task:deleted', async (data: { taskId: string }) => {
      console.log('Real-time: Task deleted, removing from cache and refetching:', data.taskId);
      
      // Remove the specific task from cache immediately
      queryClient.removeQueries({ queryKey: ['task', data.taskId] });
      
      // Refetch all task lists immediately
      await Promise.all([
        queryClient.refetchQueries({ queryKey: ['tasks'] }),
        queryClient.refetchQueries({ queryKey: ['my-created-tasks'] }),
        queryClient.refetchQueries({ queryKey: ['my-assigned-tasks'] }),
        queryClient.refetchQueries({ queryKey: ['dashboard'] }),
      ]);
      
      console.log('Real-time: Queries refetched after delete event');
    });

    return () => {
      console.log('Real-time tasks: Cleaning up socket listeners');
      socket.off('task:created');
      socket.off('task:updated');
      socket.off('task:deleted');
    };
  }, [socket, isConnected, queryClient]);
};
