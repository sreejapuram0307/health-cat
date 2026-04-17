import React from 'react';
import { AlertTriangle, Info, CheckCircle } from 'lucide-react';

const alerts = [
  { type: 'critical', message: 'Blood pressure reading 145/95 — above normal range.', time: '2 hours ago' },
  { type: 'warning',  message: 'Glucose level 180 mg/dL — monitor closely.', time: '5 hours ago' },
  { type: 'info',     message: 'Medication reminder: Take evening dose at 8:00 PM.', time: '1 day ago' },
  { type: 'ok',       message: 'SpO₂ levels back to normal (97%).', time: '2 days ago' },
];

const config = {
  critical: { icon: AlertTriangle, bg: 'bg-red-50',    border: 'border-red-200',   text: 'text-red-600',   label: 'Critical' },
  warning:  { icon: AlertTriangle, bg: 'bg-yellow-50', border: 'border-yellow-200',text: 'text-yellow-600',label: 'Warning' },
  info:     { icon: Info,          bg: 'bg-blue-50',   border: 'border-blue-200',  text: 'text-blue-600',  label: 'Info' },
  ok:       { icon: CheckCircle,   bg: 'bg-green-50',  border: 'border-green-200', text: 'text-green-600', label: 'Resolved' },
};

export default function Alerts() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Alerts</h2>
        <p className="text-gray-500 text-sm mt-1">Recent health notifications and warnings.</p>
      </div>
      <div className="space-y-3">
        {alerts.map((a, i) => {
          const { icon: Icon, bg, border, text, label } = config[a.type];
          return (
            <div key={i} className={`${bg} border ${border} rounded-xl px-5 py-4 flex items-start gap-3`}>
              <Icon size={18} className={`${text} mt-0.5 shrink-0`} />
              <div className="flex-1">
                <p className={`text-sm font-medium ${text}`}>{label}</p>
                <p className="text-sm text-gray-600 mt-0.5">{a.message}</p>
              </div>
              <span className="text-xs text-gray-400 shrink-0">{a.time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
