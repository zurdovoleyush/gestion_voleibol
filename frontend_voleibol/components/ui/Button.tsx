import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'warning' | 'ghost' | 'link';
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isLoading?: boolean;
}

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  className = '',
  isLoading = false,
  disabled,
  ...props
}: ButtonProps): JSX.Element => {
  const baseStyles = 'font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-opacity-75 transition-all duration-150 ease-in-out inline-flex items-center justify-center shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed';

  const variantStyles = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500 border border-transparent',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800 focus:ring-gray-400 border border-gray-300',
    danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500 border border-transparent',
    success: 'bg-green-500 hover:bg-green-600 text-white focus:ring-green-400 border border-transparent',
    warning: 'bg-yellow-500 hover:bg-yellow-600 text-black focus:ring-yellow-400 border border-transparent',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-700 focus:ring-gray-300 border border-transparent',
    link: 'bg-transparent hover:underline text-blue-600 focus:ring-blue-500 p-0 shadow-none hover:shadow-none',
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-2.5 text-base',
  };

  const loadingSpinner = (
    <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? loadingSpinner : leftIcon && <span className={`mr-2 ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>{leftIcon}</span>}
      {!isLoading && children}
      {!isLoading && rightIcon && <span className={`ml-2 ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>{rightIcon}</span>}
    </button>
  );
};