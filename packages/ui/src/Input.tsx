import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  helperText?: string;
}

export const Input: React.FC<InputProps> = ({ 
  label, 
  error, 
  icon,
  helperText,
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
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/50 z-10">
            {icon}
          </div>
        )}
        <input
          className={`input input-bordered w-full transition-all duration-200 
            ${icon ? 'pl-12' : ''} 
            ${error ? 'input-error border-error focus:border-error' : 'focus:border-primary focus:ring-2 focus:ring-primary/20'} 
            hover:border-primary/50 
            bg-base-100 text-base-content
            placeholder:text-base-content/40
            border-2
            ${className}`}
          {...props}
        />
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
