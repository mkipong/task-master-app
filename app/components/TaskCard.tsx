'use client';

import React from 'react';
import { Task } from '@/app/lib/supabase';
import { useTaskStore } from '@/app/store/taskStore';
import { updateTask } from '@/app/lib/supabase';
import { Trash2, CheckCircle2, Clock } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  compact?: boolean;
}

export default function TaskCard({ task, compact = false }: TaskCardProps) {
  const { updateTask: updateTaskLocal } = useTaskStore();
  const isOverdue = new Date(task.due_date) < new Date() && task.status !== 'done';
  const daysUntilDue = Math.ceil((new Date(task.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  const handleStatusChange = async () => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      await updateTask(task.id, { status: newStatus });
      updateTaskLocal(task.id, { status: newStatus });
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const priorityColor = {
    critical: 'bg-red-100 text-red-800 border-red-300',
    high: 'bg-orange-100 text-orange-800 border-orange-300',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    low: 'bg-gray-100 text-gray-800 border-gray-300',
  };

  const contextColor = {
    PNGOPRA: 'bg-blue-100 text-blue-800',
    University: 'bg-purple-100 text-purple-800',
    EmKay: 'bg-pink-100 text-pink-800',
    Personal: 'bg-green-100 text-green-800',
  };

  return (
    <div
      className={`${
        compact
          ? 'bg-white border-l-4 border-blue-500 p-3 rounded shadow-sm hover:shadow-md'
          : 'bg-white rounded-lg shadow-lg p-4 border-t-4 border-blue-500'
      } transition ${isOverdue ? 'ring-2 ring-red-400' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={handleStatusChange}
              className={`flex-shrink-0 ${task.status === 'done' ? 'text-green-500' : 'text-gray-300'}`}
            >
              <CheckCircle2 size={20} />
            </button>
            <h3
              className={`text-sm font-semibold ${
                compact ? 'line-clamp-1' : ''
              } ${task.status === 'done' ? 'line-through text-gray-500' : 'text-gray-800'}`}
            >
              {task.title}
            </h3>
          </div>

          <div className="flex flex-wrap gap-2 items-center mt-2">
            <span className={`text-xs px-2 py-1 rounded ${contextColor[task.context as keyof typeof contextColor]}`}>
              {task.context}
            </span>
            <span className={`text-xs px-2 py-1 rounded border ${priorityColor[task.priority as keyof typeof priorityColor]}`}>
              {task.priority}
            </span>
            {isOverdue && (
              <span className="text-xs px-2 py-1 rounded bg-red-200 text-red-800 font-bold">
                OVERDUE
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
            <Clock size={14} />
            {isOverdue
              ? `${Math.abs(daysUntilDue)} days overdue`
              : daysUntilDue === 0
              ? 'Due today'
              : `${daysUntilDue} days left`}
          </div>
        </div>

        <button className="text-gray-400 hover:text-red-600 flex-shrink-0">
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}
