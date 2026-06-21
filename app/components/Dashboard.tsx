'use client';

import React, { useEffect, useState } from 'react';
import { useTaskStore } from '@/app/store/taskStore';
import { fetchTasks } from '@/app/lib/supabase';
import TaskCard from './TaskCard';
import TaskForm from './TaskForm';
import ViewSelector from './ViewSelector';
import OverdueAlert from './OverdueAlert';
import { AlertCircle, Plus } from 'lucide-react';

export default function Dashboard() {
  const { tasks, setTasks, loading, setLoading, view, getOverdueTasks, getCriticalTasks } = useTaskStore();
  const [showForm, setShowForm] = useState(false);
  const [userId] = useState('demo-user'); // Replace with actual auth

  useEffect(() => {
    const loadTasks = async () => {
      setLoading(true);
      try {
        const data = await fetchTasks(userId);
        setTasks(data);
      } catch (error) {
        console.error('Failed to load tasks:', error);
      } finally {
        setLoading(false);
      }
    };
    loadTasks();
  }, [userId, setTasks, setLoading]);

  const overdueTasks = getOverdueTasks();
  const criticalTasks = getCriticalTasks();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">Task Master EA</h1>
        <p className="text-blue-200">Unified task management across PNGOPRA, University, EmKay & Personal</p>
      </div>

      {/* Critical Alerts */}
      {(overdueTasks.length > 0 || criticalTasks.length > 0) && (
        <OverdueAlert overdue={overdueTasks} critical={criticalTasks} />
      )}

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <ViewSelector />
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition"
        >
          <Plus size={20} /> Add Task
        </button>
      </div>

      {/* Task Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto">
            <TaskForm onClose={() => setShowForm(false)} />
          </div>
        </div>
      )}

      {/* Main Content */}
      {loading ? (
        <div className="text-center text-white">Loading tasks...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Overdue (Priority Column) */}
          <div className="lg:col-span-1">
            <h2 className="text-xl font-bold text-red-300 mb-4 flex items-center gap-2">
              <AlertCircle size={24} /> Overdue ({overdueTasks.length})
            </h2>
            <div className="space-y-3">
              {overdueTasks.map((task) => (
                <TaskCard key={task.id} task={task} compact />
              ))}
            </div>
          </div>

          {/* Main View (Kanban/List/Calendar/Dashboard) */}
          <div className="lg:col-span-3">
            {view === 'dashboard' && <DashboardView tasks={tasks} />}
            {view === 'kanban' && <KanbanView tasks={tasks} />}
            {view === 'list' && <ListView tasks={tasks} />}
            {view === 'calendar' && <CalendarView tasks={tasks} />}
          </div>
        </div>
      )}
    </div>
  );
}

function DashboardView({ tasks }: { tasks: any[] }) {
  const contexts = ['PNGOPRA', 'University', 'EmKay', 'Personal'];
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {contexts.map((ctx) => {
        const ctxTasks = tasks.filter((t) => t.context === ctx);
        const done = ctxTasks.filter((t) => t.status === 'done').length;
        const percent = ctxTasks.length > 0 ? Math.round((done / ctxTasks.length) * 100) : 0;

        return (
          <div key={ctx} className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">{ctx}</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm text-gray-600">
                <span>{ctxTasks.length} total</span>
                <span>{done} done ({percent}%)</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${percent}%` }}
                ></div>
              </div>
              <div className="mt-4 space-y-2 max-h-48 overflow-y-auto">
                {ctxTasks.slice(0, 5).map((task) => (
                  <TaskCard key={task.id} task={task} compact />
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function KanbanView({ tasks }: { tasks: any[] }) {
  const statuses = ['todo', 'in_progress', 'blocked', 'done'];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statuses.map((status) => (
        <div key={status} className="bg-gray-100 rounded-lg p-4">
          <h3 className="font-bold text-gray-800 mb-4 capitalize">{status.replace('_', ' ')}</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {tasks
              .filter((t) => t.status === status)
              .map((task) => (
                <TaskCard key={task.id} task={task} compact />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ListView({ tasks }: { tasks: any[] }) {
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-bold text-gray-800">Task</th>
            <th className="px-4 py-3 text-left text-sm font-bold text-gray-800">Context</th>
            <th className="px-4 py-3 text-left text-sm font-bold text-gray-800">Due Date</th>
            <th className="px-4 py-3 text-left text-sm font-bold text-gray-800">Priority</th>
            <th className="px-4 py-3 text-left text-sm font-bold text-gray-800">Status</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="border-b hover:bg-gray-50">
              <td className="px-4 py-3 text-sm text-gray-800">{task.title}</td>
              <td className="px-4 py-3 text-sm"><span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">{task.context}</span></td>
              <td className="px-4 py-3 text-sm text-gray-600">{new Date(task.due_date).toLocaleDateString()}</td>
              <td className="px-4 py-3 text-sm capitalize"><span className={`px-2 py-1 rounded text-white ${task.priority === 'critical' ? 'bg-red-500' : task.priority === 'high' ? 'bg-orange-500' : 'bg-gray-500'}`}>{task.priority}</span></td>
              <td className="px-4 py-3 text-sm capitalize">{task.status.replace('_', ' ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CalendarView({ tasks }: { tasks: any[] }) {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <p className="text-gray-600">Calendar view - showing tasks by due date</p>
      {/* Calendar grid would go here */}
      <div className="mt-4 space-y-2">
        {tasks.slice(0, 10).map((task) => (
          <TaskCard key={task.id} task={task} compact />
        ))}
      </div>
    </div>
  );
}
