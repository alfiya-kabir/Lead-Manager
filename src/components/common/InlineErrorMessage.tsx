import React from 'react';

interface InlineErrorMessageProps {
  message?: string;
}

const InlineErrorMessage: React.FC<InlineErrorMessageProps> = ({ message }) => {
  return (
    <div className="space-y-6">
      <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-r-md p-4">
        <h4 className="font-semibold text-red-800 dark:text-red-200 mb-2">
          ⚠️ Error
        </h4>
        <p className="text-sm text-red-700 dark:text-red-300">
          {message || 'Something went wrong'}
        </p>
      </div>
    </div>
  );
};

export default InlineErrorMessage;