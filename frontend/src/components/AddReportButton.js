import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusIcon } from '@heroicons/react/24/solid';

const AddReportButton = () => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate('/user/new-report')}
      className="btn-primary fixed bottom-6 right-6 z-30 rounded-full px-5 py-3.5 shadow-pop md:hidden"
      aria-label="Report an issue"
    >
      <PlusIcon className="h-5 w-5" />
      Report issue
    </button>
  );
};

export default AddReportButton;
