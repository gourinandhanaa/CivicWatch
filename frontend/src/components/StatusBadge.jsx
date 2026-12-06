import React from 'react';

const STATUS = {
  Pending: { cls: 'badge-pending', dot: 'bg-amber-500' },
  'In Progress': { cls: 'badge-progress', dot: 'bg-sky-500' },
  Resolved: { cls: 'badge-resolved', dot: 'bg-emerald-500' }
};

export const StatusBadge = ({ status }) => {
  const s = STATUS[status] || { cls: 'badge-neutral', dot: 'bg-slate-400' };
  return (
    <span className={s.cls}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status || 'Unknown'}
    </span>
  );
};

// Severity 1-5 shown as a small coloured pill
export const SeverityBadge = ({ severity }) => {
  const n = Number(severity) || 0;
  const cls =
    n >= 4 ? 'bg-red-50 text-red-700 ring-red-600/20' : n === 3 ? 'bg-amber-50 text-amber-700 ring-amber-600/20' : 'bg-emerald-50 text-emerald-700 ring-emerald-600/20';
  const label = n >= 4 ? 'High' : n === 3 ? 'Medium' : 'Low';
  return <span className={`badge ${cls}`}>{label} · {n}/5</span>;
};

export default StatusBadge;
