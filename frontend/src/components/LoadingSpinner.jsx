import React from 'react';
import PropTypes from 'prop-types';

const sizes = { sm: 'h-5 w-5 border-2', md: 'h-9 w-9 border-[3px]', lg: 'h-12 w-12 border-4' };

// `centered` fills a screen-height area (used by route guards)
const LoadingSpinner = ({ size = 'md', className = '', centered = false }) => (
  <div className={`flex items-center justify-center ${centered ? 'min-h-[50vh]' : ''}`} role="status" aria-label="Loading">
    <div className={`animate-spin rounded-full border-brand-600 border-t-transparent ${sizes[size] || sizes.md} ${className}`} />
  </div>
);

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
  centered: PropTypes.bool
};

export default LoadingSpinner;
