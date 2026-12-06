import React from 'react';
import PropTypes from 'prop-types';

const tones = {
  blue: 'bg-brand-50 text-brand-600',
  indigo: 'bg-indigo-50 text-indigo-600',
  amber: 'bg-amber-50 text-amber-600',
  emerald: 'bg-emerald-50 text-emerald-600'
};

// Stat tile. `icon` should be a heroicon element; its colour is set by `color`.
const DashboardCard = ({ title, value, icon, color = 'blue', description }) => (
  <div className="card card-pad animate-fade-up transition hover:-translate-y-0.5 hover:shadow-pop">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      </div>
      <div className={`grid h-11 w-11 place-items-center rounded-xl ${tones[color] || tones.blue} [&>svg]:h-6 [&>svg]:w-6`}>{icon}</div>
    </div>
    {description && <p className="mt-3 text-sm text-slate-400">{description}</p>}
  </div>
);

DashboardCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.node,
  color: PropTypes.oneOf(['blue', 'indigo', 'amber', 'emerald']),
  description: PropTypes.string
};

export default DashboardCard;
