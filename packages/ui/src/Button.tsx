import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'error' | 'success' | 'warning' | 'info' | 'outline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  loading?: boolean;
  outline?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  outline = false,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseClass = 'btn transition-all duration-100 font-semibold';
  const variantClass = outline ? `btn-outline btn-${variant}` : `btn-${variant}`;
  const sizeClass = `btn-${size}`;
  const loadingClass = loading ? 'loading' : '';
  const widthClass = fullWidth ? 'w-full' : '';
  const hoverClass = !disabled && !loading ? 'hover:brightness-110 active:brightness-90' : '';

  return (
    <button
      className={`${baseClass} ${variantClass} ${sizeClass} ${loadingClass} ${widthClass} ${hoverClass} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {children}
    </button>
  );
};
