'use client';

import React from 'react';
import { useTaskStore } from '@/app/store/taskStore';
import { LayoutDashboard, Columns3, List, Calendar } from 'lucide-react';

export default function ViewSelector() {
  const { view, setView } = useTaskStore();

  const views = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'kanban', label: 'Kanban', icon: Columns3 },
    { id: 'list', label: 'List', icon: List },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
  ];

  return (
    <div className="flex gap-2 bg-white rounded-lg shadow-lg p-2">
      {views.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => setView(id as any)}
          className={`flex items-center gap-2 px-4 py-2 rounded transition ${
            view === id
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Icon size={18} />
          <span className="hidden sm:inline text-sm font-semibold">{label}</span>
        </button>
      ))}
    </div>
  );
}
