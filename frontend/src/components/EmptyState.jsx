import React from 'react';

const EmptyState = ({ icon, title, message, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
    {icon && <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-600">{icon}</div>}
    <h3 className="text-base font-semibold text-slate-900">{title}</h3>
    {message && <p className="mt-1.5 max-w-sm text-sm text-slate-500">{message}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
