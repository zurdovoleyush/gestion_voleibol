
import React from 'react';

// The value for a select can be a string/number for single, or an array of strings for multiple.
type SelectValue = string | number | readonly string[];

// Omit the original 'value' from HTMLSelectAttributes to avoid type conflicts and define our own.
interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'value'> {
  label?: string;
  error?: string;
  options: { value: string | number; label: string }[];
  containerClassName?: string;
  placeholder?: string;
  value?: SelectValue; // Explicitly define the value prop for better type handling.
}

export const Select = ({ 
  label, 
  id, 
  error, 
  options, 
  className = '', 
  containerClassName = '', 
  placeholder, 
  multiple,
  value, // Destructure the value prop.
  ...restProps 
}: SelectProps): JSX.Element => {
  const defaultSelectClasses = "mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md shadow-sm bg-white disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed";
  const errorSelectClasses = "border-red-500 focus:ring-red-500 focus:border-red-500";
  
  return (
    <div className={`mb-4 ${containerClassName}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`${defaultSelectClasses} ${error ? errorSelectClasses : ''} ${className}`}
        multiple={multiple} 
        value={value} // Pass the value prop explicitly. `restProps` no longer contains it.
        {...restProps}    
      >
        {placeholder && !multiple && <option value="">{placeholder}</option>}
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
};
