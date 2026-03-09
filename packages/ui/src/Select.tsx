import React from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({ 
  label, 
  options, 
  error, 
  helperText,
  icon,
  className = '', 
  ...props 
}) => {
  return (
    <div className="form-control w-full">
      {label && (
        <label className="label">
          <span className="label-text font-semibold text-base">{label}</span>
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/50 pointer-events-none z-10">
            {icon}
          </div>
        )}
        <select 
          className={`
            select select-bordered w-full 
            transition-all duration-200
            ${icon ? 'pl-12 pr-12' : 'pr-12'} 
            ${error ? 'select-error border-error focus:border-error' : 'focus:border-primary focus:ring-2 focus:ring-primary/20'} 
            hover:border-primary/50 
            bg-base-100 text-base-content
            font-medium
            border-2
            appearance-none
            [&>option]:bg-base-100
            [&>option]:text-base-content
            [&>option]:py-3
            [&>option]:px-4
            [&>option]:font-medium
            [&>option]:text-lg
            ${className}
          `} 
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-base-100 text-base-content py-3 px-4">
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg className="w-5 h-5 text-base-content/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      {(error || helperText) && (
        <label className="label">
          <span className={`label-text-alt ${error ? 'text-error font-medium' : 'text-base-content/60'}`}>
            {error || helperText}
          </span>
        </label>
      )}
    </div>
  );
};
