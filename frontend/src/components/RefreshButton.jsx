import React from 'react';
import PropTypes from 'prop-types';
import { ArrowPathIcon } from '@heroicons/react/24/outline';

const RefreshButton = ({ onClick, tooltip = 'Refresh data', className = '' }) => (
  <button type="button" onClick={onClick} title={tooltip} aria-label={tooltip} className={`btn-secondary px-3 ${className}`}>
    <ArrowPathIcon className="h-5 w-5" />
    <span className="hidden sm:inline">Refresh</span>
  </button>
);

RefreshButton.propTypes = { onClick: PropTypes.func.isRequired, tooltip: PropTypes.string, className: PropTypes.string };

export default RefreshButton;
