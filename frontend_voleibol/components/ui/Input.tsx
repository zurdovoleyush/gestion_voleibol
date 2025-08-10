import React from 'react';

interface CommonInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
  wrapperClassName?: string;
  icon?: React.ReactNode;
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement>, CommonInputProps {}

export const Input = ({ label, id, error, className = '', containerClassName = '', wrapperClassName = '', icon, ...props }: InputProps): JSX.Element => {
  const baseInputClasses = "block w-full text-sm text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed";
  const inputWithIconClasses = icon ? "pl-10" : "px-3";
  const errorInputClasses = "border-red-500 focus:ring-red-500 focus:border-red-500";

  return (
    <div className={`mb-4 ${containerClassName}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <div className={`relative ${wrapperClassName}`}>
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            {icon}
          </div>
        )}
        <input
          id={id}
          className={`${baseInputClasses} ${inputWithIconClasses} py-2 ${error ? errorInputClasses : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement>, CommonInputProps {}

export const Textarea = ({ label, id, error, className = '', containerClassName = '', ...props }: TextareaProps): JSX.Element => {
  const defaultTextareaClasses = "mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed";
  const errorTextareaClasses = "border-red-500 focus:ring-red-500 focus:border-red-500";

  return (
    <div className={`mb-4 ${containerClassName}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={`${defaultTextareaClasses} ${error ? errorTextareaClasses : ''} ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
};