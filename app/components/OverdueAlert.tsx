'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface OverdueAlertProps {
  overdue: any[];
  critical: any[];
}

export default function OverdueAlert({ overdue, critical }: OverdueAlertProps) {
  if (overdue.length === 0 && critical.length === 0) return null;

  return (
    <div className="mb-6 space-y-3">
      {critical.length > 0 && (
        <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 flex items-center gap-3">
          <AlertTriangle className="text-red-500 flex-shrink-0" size={24} />
          <div>
            <h3 className="font-bold text-red-600">{critical.length} Critical Task(s)</h3>
            <p className="text-sm text-red-500">These require immediate attention</p>
          </div>
        </div>
      )}

      {overdue.length > 0 && (
        <div className="bg-orange-500/20 border border-orange-500 rounded-lg p-4 flex items-center gap-3">
          <AlertTriangle className="text-orange-500 flex-shrink-0" size={24} />
          <div>
            <h3 className="font-bold text-orange-600">{overdue.length} Overdue Task(s)</h3>
            <p className="text-sm text-orange-500">These are past their due date</p>
          </div>
        </div>
      )}
    </div>
  );
}
