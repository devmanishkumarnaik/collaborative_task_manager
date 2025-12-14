import React from 'react';
import { useDashboard } from '../hooks/useTasks';
import { useRealtimeTasks } from '../hooks/useRealtimeTasks';
import { TaskPriority, TaskStatus } from '../types';
import type { Task, User } from '../types';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  useRealtimeTasks();
  const { data, isLoading, error } = useDashboard();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return <div className="text-red-600">Error loading dashboard</div>;
  }

  const { assignedTasks = [], createdTasks = [], overdueTasks = [] } = data?.data || {};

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

  const TaskCard: React.FC<{ task: Task }> = ({ task }) => {
    const isOverdue = new Date(task.dueDate) < new Date() && task.status !== TaskStatus.COMPLETED;
    const assignee = typeof task.assignedToId === 'object' ? task.assignedToId as User : null;

    return (
      <div className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-gray-900 flex-1">{task.title}</h3>
          {isOverdue && (
            <span className="ml-2 px-2 py-1 text-xs rounded bg-red-100 text-red-800">Overdue</span>
          )}
        </div>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{task.description}</p>
        <div className="flex flex-wrap gap-2 mb-3">
          <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
            {task.priority}
          </span>
          <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
            {task.status}
          </span>
        </div>
        <div className="flex justify-between items-center text-sm text-gray-500">
          <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
          {assignee && <span className="text-xs">Assigned to: {assignee.name}</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="px-4 py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">Overview of your tasks and assignments</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Assigned to Me</h3>
          <p className="text-3xl font-bold text-blue-600">{assignedTasks.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Created by Me</h3>
          <p className="text-3xl font-bold text-green-600">{createdTasks.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Overdue</h3>
          <p className="text-3xl font-bold text-red-600">{overdueTasks.length}</p>
        </div>
      </div>

      <div className="space-y-8">
        {overdueTasks.length > 0 && (
          <section>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Overdue Tasks</h2>
              <span className="text-sm text-red-600 font-medium">{overdueTasks.length} task(s)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {overdueTasks.map((task) => (
                <TaskCard key={task._id} task={task} />
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Tasks Assigned to Me</h2>
            <Link to="/tasks" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              View all tasks →
            </Link>
          </div>
          {assignedTasks.length === 0 ? (
            <p className="text-gray-500 py-8 text-center">No tasks assigned to you yet</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assignedTasks.slice(0, 6).map((task) => (
                <TaskCard key={task._id} task={task} />
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Tasks Created by Me</h2>
          </div>
          {createdTasks.length === 0 ? (
            <p className="text-gray-500 py-8 text-center">You haven't created any tasks yet</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {createdTasks.slice(0, 6).map((task) => (
                <TaskCard key={task._id} task={task} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
