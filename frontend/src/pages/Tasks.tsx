import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from '../hooks/useTasks';
import { useUsers } from '../hooks/useUsers';
import { useRealtimeTasks } from '../hooks/useRealtimeTasks';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { TaskPriority, TaskStatus } from '../types';
import type { Task, CreateTaskDto, UpdateTaskDto, User, TaskFilter } from '../types';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  priority: z.nativeEnum(TaskPriority, { message: 'Priority is required' }),
  status: z.nativeEnum(TaskStatus, { message: 'Status is required' }),
  assignedToId: z.string().optional(),
});

type TaskFormData = z.infer<typeof taskSchema>;

const Tasks: React.FC = () => {
  useRealtimeTasks();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteConfirmTask, setDeleteConfirmTask] = useState<{ id: string; title: string } | null>(null);
  const [filters, setFilters] = useState<TaskFilter>({});

  // Clean up filters to remove undefined values
  const cleanFilters: TaskFilter = {};
  if (filters.status) cleanFilters.status = filters.status;
  if (filters.priority) cleanFilters.priority = filters.priority;
  if (filters.sortBy) cleanFilters.sortBy = filters.sortBy;
  if (filters.sortOrder) cleanFilters.sortOrder = filters.sortOrder;

  const { data, isLoading, error } = useTasks(Object.keys(cleanFilters).length > 0 ? cleanFilters : undefined);
  const { data: usersData } = useUsers();
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
  });

  // Handle error state
  if (error) {
    return (
      <div className="px-4 py-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-800 font-medium">Error loading tasks</p>
          <p className="text-red-600 text-sm mt-2">{(error as Error).message || 'Failed to fetch tasks'}</p>
        </div>
      </div>
    );
  }

  const handleCreateTask = () => {
    setEditingTask(null);
    reset({
      title: '',
      description: '',
      dueDate: '',
      priority: TaskPriority.MEDIUM,
      status: TaskStatus.TODO,
      assignedToId: '',
    });
    setShowModal(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    reset({
      title: task.title,
      description: task.description,
      dueDate: new Date(task.dueDate).toISOString().split('T')[0],
      priority: task.priority,
      status: task.status,
      assignedToId: task.assignedToId 
        ? (typeof task.assignedToId === 'object' && task.assignedToId ? task.assignedToId._id : task.assignedToId) 
        : '',
    });
    setShowModal(true);
  };

  const onSubmit = async (data: TaskFormData) => {
    try {
      console.log('Submitting task:', { editingTask: !!editingTask, data });
      
      if (editingTask) {
        // Check if user is only assignee (not creator) - use safe null checks
        const isCreator = user && editingTask.creatorId && (
          typeof editingTask.creatorId === 'object' && editingTask.creatorId
            ? editingTask.creatorId._id === user._id
            : editingTask.creatorId === user._id
        );
        const isAssignee = user && editingTask.assignedToId && (
          typeof editingTask.assignedToId === 'object' && editingTask.assignedToId
            ? editingTask.assignedToId._id === user._id
            : editingTask.assignedToId === user._id
        );
        
        let taskData: UpdateTaskDto;
        
        if (isAssignee && !isCreator) {
          // Assignee can only update status
          taskData = {
            status: data.status,
          };
          console.log('Assignee updating status only:', taskData);
        } else {
          // Creator can update all fields
          taskData = {
            title: data.title,
            description: data.description,
            dueDate: new Date(data.dueDate).toISOString(),
            priority: data.priority,
            status: data.status,
            assignedToId: data.assignedToId ? data.assignedToId : null,
          };
          console.log('Creator updating all fields:', taskData);
        }
        
        console.log('Updating task:', editingTask._id);
        const result = await updateMutation.mutateAsync({ id: editingTask._id, data: taskData });
        console.log('Task updated successfully:', result);
        showToast('Task updated successfully', 'success');
      } else {
        // Creating new task
        const taskData = {
          title: data.title,
          description: data.description,
          dueDate: new Date(data.dueDate).toISOString(),
          priority: data.priority,
          status: data.status,
          assignedToId: data.assignedToId || undefined,
        };
        console.log('Creating new task');
        const result = await createMutation.mutateAsync(taskData as CreateTaskDto);
        console.log('Task created successfully:', result);
        showToast('Task created successfully', 'success');
      }
      setShowModal(false);
      reset();
      setEditingTask(null);
    } catch (error) {
      console.error('Error saving task:', error);
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      showToast(err.response?.data?.message || err.message || 'Failed to save task', 'error');
    }
  };

  const handleDeleteTask = (id: string, title: string) => {
    setDeleteConfirmTask({ id, title });
  };

  const confirmDelete = async () => {
    if (!deleteConfirmTask) return;
    
    try {
      console.log('Deleting task:', deleteConfirmTask.id);
      console.log('Current user:', user?._id);
      await deleteMutation.mutateAsync(deleteConfirmTask.id);
      console.log('Task deleted successfully');
      showToast('Task deleted successfully', 'success');
      setDeleteConfirmTask(null);
    } catch (error) {
      console.error('Error deleting task:', error);
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete task';
      console.error('Delete error message:', errorMessage);
      showToast(errorMessage, 'error');
      setDeleteConfirmTask(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmTask(null);
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.URGENT: return 'bg-red-100 text-red-800';
      case TaskPriority.HIGH: return 'bg-orange-100 text-orange-800';
      case TaskPriority.MEDIUM: return 'bg-yellow-100 text-yellow-800';
      case TaskPriority.LOW: return 'bg-green-100 text-green-800';
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.TODO: return 'bg-gray-100 text-gray-800';
      case TaskStatus.IN_PROGRESS: return 'bg-blue-100 text-blue-800';
      case TaskStatus.REVIEW: return 'bg-purple-100 text-purple-800';
      case TaskStatus.COMPLETED: return 'bg-green-100 text-green-800';
    }
  };

  const tasks = data?.data.tasks || [];
  const users = usersData?.data.users || [];

  return (
    <div className="px-4 py-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">All Tasks</h1>
          <p className="mt-2 text-sm text-gray-600">Manage and track all tasks</p>
        </div>
        <button onClick={handleCreateTask} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
          + Create Task
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select 
              value={filters.status || ''} 
              onChange={(e) => setFilters({...filters, status: e.target.value ? e.target.value as TaskStatus : undefined})} 
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All</option>
              {Object.values(TaskStatus).map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select 
              value={filters.priority || ''} 
              onChange={(e) => setFilters({...filters, priority: e.target.value ? e.target.value as TaskPriority : undefined})} 
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All</option>
              {Object.values(TaskPriority).map((priority) => (
                <option key={priority} value={priority}>{priority}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
            <select value={filters.sortBy || 'createdAt'} onChange={(e) => setFilters({...filters, sortBy: e.target.value as 'dueDate' | 'createdAt' | 'priority' | 'status'})} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500">
              <option value="createdAt">Created Date</option>
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority</option>
              <option value="status">Status</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
            <select value={filters.sortOrder || 'desc'} onChange={(e) => setFilters({...filters, sortOrder: e.target.value as 'asc' | 'desc'})} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500">
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>
      ) : tasks.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center"><p className="text-gray-500">No tasks found</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task: Task) => {
            const assignee = typeof task.assignedToId === 'object' && task.assignedToId ? task.assignedToId as User : null;
            const creator = typeof task.creatorId === 'object' && task.creatorId ? task.creatorId as User : null;
            const isOverdue = new Date(task.dueDate) < new Date() && task.status !== TaskStatus.COMPLETED;
            
            // Safely check if user is creator
            const isCreator = user && task.creatorId && (
              typeof task.creatorId === 'object' && task.creatorId 
                ? task.creatorId._id === user._id 
                : task.creatorId === user._id
            );
            
            // Safely check if user is assignee
            const isAssignee = user && task.assignedToId && (
              typeof task.assignedToId === 'object' && task.assignedToId
                ? task.assignedToId._id === user._id 
                : task.assignedToId === user._id
            );

            return (
              <div key={task._id} className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-gray-900 flex-1">{task.title}</h3>
                  {isOverdue && <span className="ml-2 px-2 py-1 text-xs rounded bg-red-100 text-red-800">Overdue</span>}
                </div>
                <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>{task.priority}</span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>{task.status}</span>
                </div>
                <div className="text-sm text-gray-500 mb-3">
                  <p>Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                  {creator && <p className="text-xs mt-1">Created by: {creator.name}</p>}
                  {assignee && <p className="text-xs mt-1">Assigned: {assignee.name}</p>}
                </div>
                <div className="flex gap-2">
                  {(isCreator || isAssignee) && (
                    <button onClick={() => handleEditTask(task)} className="flex-1 bg-blue-50 text-blue-600 px-3 py-1 rounded text-sm hover:bg-blue-100">Edit</button>
                  )}
                  {isCreator && (
                    <button onClick={() => handleDeleteTask(task._id, task.title)} className="flex-1 bg-red-50 text-red-600 px-3 py-1 rounded text-sm hover:bg-red-100">Delete</button>
                  )}
                  {!isCreator && !isAssignee && (
                    <span className="text-sm text-gray-400 py-1">View only</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (() => {
        // Determine if user is only assignee (not creator) for editing
        const isEditingAsAssignee = editingTask && user && 
          editingTask.assignedToId && 
          (typeof editingTask.assignedToId === 'object' && editingTask.assignedToId
            ? editingTask.assignedToId._id === user._id 
            : editingTask.assignedToId === user._id) &&
          !(editingTask.creatorId && (typeof editingTask.creatorId === 'object' && editingTask.creatorId
            ? editingTask.creatorId._id === user._id 
            : editingTask.creatorId === user._id));

        // Get creator email
        const creatorEmail = editingTask && editingTask.creatorId && typeof editingTask.creatorId === 'object' 
          ? editingTask.creatorId.email 
          : null;

        return (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h2 className="text-2xl font-bold mb-4">
                  {editingTask ? (isEditingAsAssignee ? 'Update Task Status' : 'Edit Task') : 'Create Task'}
                </h2>
                
                {/* Show creator email for assignees */}
                {isEditingAsAssignee && creatorEmail && (
                  <div className="mb-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-gray-900 mb-1">Submit Your Task</h3>
                        <p className="text-xs text-gray-600 mb-2">Contact the task creator for any questions or to submit your completed work:</p>
                        <a 
                          href={`mailto:${creatorEmail}`} 
                          className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                        >
                          <svg className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                            <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                          </svg>
                          {creatorEmail}
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {!isEditingAsAssignee && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                        <input {...register('title')} className="w-full border border-gray-300 rounded-md px-3 py-2" />
                        {errors.title && <p className="text-red-600 text-sm mt-1">{errors.title.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea {...register('description')} rows={3} className="w-full border border-gray-300 rounded-md px-3 py-2"></textarea>
                        {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                        <input {...register('dueDate')} type="date" className="w-full border border-gray-300 rounded-md px-3 py-2" />
                        {errors.dueDate && <p className="text-red-600 text-sm mt-1">{errors.dueDate.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                        <select {...register('priority')} className="w-full border border-gray-300 rounded-md px-3 py-2">
                          {Object.values(TaskPriority).map((p) => <option key={p} value={p}>{p}</option>)}
                        </select>
                        {errors.priority && <p className="text-red-600 text-sm mt-1">{errors.priority.message}</p>}
                      </div>
                    </>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select {...register('status')} className="w-full border border-gray-300 rounded-md px-3 py-2">
                      {Object.values(TaskStatus).map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {errors.status && <p className="text-red-600 text-sm mt-1">{errors.status.message}</p>}
                  </div>
                  {!isEditingAsAssignee && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
                      <select {...register('assignedToId')} className="w-full border border-gray-300 rounded-md px-3 py-2">
                        <option value="">Unassigned</option>
                        {users.filter(u => u._id !== user?._id).map((assignUser) => <option key={assignUser._id} value={assignUser._id}>{assignUser.name}</option>)}
                      </select>
                    </div>
                  )}
                  {isEditingAsAssignee && (
                    <div className="bg-blue-50 border border-blue-200 rounded-md p-3 text-sm text-blue-800">
                      <p className="font-medium">Note: As an assignee, you can only update the task status.</p>
                    </div>
                  )}
                  <div className="flex gap-2 pt-4">
                    <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50">
                      {editingTask ? 'Update' : 'Create'}
                    </button>
                    <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Delete Confirmation Modal */}
      {deleteConfirmTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">
              Confirm Deletion
            </h3>
            <p className="text-sm text-gray-600 text-center mb-6">
              Are you sure you want to delete "<span className="font-medium text-gray-900">{deleteConfirmTask.title}</span>"? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={cancelDelete}
                className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
