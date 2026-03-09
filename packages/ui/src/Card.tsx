import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  hoverable?: boolean;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  title, 
  className = '',
  hoverable = false,
  noPadding = false
}) => {
  return (
    <div className={`
      card bg-base-100 shadow border border-base-300
      transition-all duration-100
      ${hoverable ? 'hover:shadow-md hover:border-base-400 cursor-pointer' : ''}
      ${className}
    `}>
      <div className={noPadding ? '' : 'card-body p-6'}>
        {title && <h2 className="card-title text-xl font-bold mb-4">{title}</h2>}
        {children}
      </div>
    </div>
  );
};
