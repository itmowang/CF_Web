import React from 'react';

interface Column {
  key: string;
  title: string;
  render?: (value: any, row: any) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

interface TableProps {
  columns: Column[];
  data: any[];
  className?: string;
  hoverable?: boolean;
  striped?: boolean;
}

export const Table: React.FC<TableProps> = ({ 
  columns, 
  data, 
  className = '',
  hoverable = true,
  striped = false
}) => {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="table w-full">
        <thead>
          <tr className="border-b-2 border-base-300">
            {columns.map((col) => (
              <th 
                key={col.key} 
                className={`bg-base-200/50 font-bold text-sm uppercase tracking-wider py-4 ${
                  col.align === 'center' ? 'text-center' : 
                  col.align === 'right' ? 'text-right' : 'text-left'
                }`}
                style={{ width: col.width }}
              >
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr 
              key={idx}
              className={`
                border-b border-base-200 transition-all duration-200
                ${hoverable ? 'hover:bg-base-200/50 hover:shadow-sm cursor-pointer' : ''}
                ${striped && idx % 2 === 1 ? 'bg-base-100' : ''}
              `}
            >
              {columns.map((col) => (
                <td 
                  key={col.key}
                  className={`py-4 ${
                    col.align === 'center' ? 'text-center' : 
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
