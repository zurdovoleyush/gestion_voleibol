import React from 'react';
import { Button } from './Button'; 

export interface ColumnDefinition<T> {
  key: keyof T | string; 
  header: string;
  render?: (item: T, index: number) => React.ReactNode;
  cellClassName?: string | ((item: T) => string);
  headerClassName?: string;
  sortable?: boolean; 
}

interface TableProps<T> {
  columns: ColumnDefinition<T>[];
  data: T[];
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  isLoading?: boolean;
  emptyStateMessage?: string;
  emptyStateIcon?: React.ReactNode;
  actionColumnHeader?: string;
  rowKey?: keyof T | ((item: T) => string | number); 
  onRowClick?: (item: T) => void;
}

export const Table = <T extends object>( 
  {
    columns,
    data,
    onEdit,
    onDelete,
    isLoading = false,
    emptyStateMessage = "No hay datos disponibles.",
    emptyStateIcon = <i className="fas fa-box-open fa-3x text-gray-400"></i>,
    actionColumnHeader = "Acciones",
    rowKey = 'id' as keyof T, 
    onRowClick,
  }: TableProps<T>
): JSX.Element => {
  
  const hasActions = onEdit || onDelete;

  const getRowKey = (item: T): string | number => {
    if (typeof rowKey === 'function') {
      return rowKey(item);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (item as any)[rowKey] ?? Math.random(); 
  };

  return (
    <div className="overflow-x-auto bg-white shadow-lg rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col) => (
              <th
                key={String(col.key)}
                scope="col"
                className={`px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider ${col.headerClassName || ''}`}
              >
                {col.header}
              </th>
            ))}
            {hasActions && (
              <th scope="col" className="px-6 py-3.5 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                {actionColumnHeader}
              </th>
            )}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {isLoading ? (
            <tr>
              <td colSpan={columns.length + (hasActions ? 1 : 0)} className="px-6 py-16 text-center text-gray-500">
                <div className="flex flex-col items-center">
                  <svg className="animate-spin h-8 w-8 text-blue-500 mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <p className="text-sm">Cargando datos...</p>
                </div>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (hasActions ? 1 : 0)} className="px-6 py-16 text-center text-gray-500">
                <div className="flex flex-col items-center">
                  {emptyStateIcon}
                  <p className="mt-3 text-sm">{emptyStateMessage}</p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <tr 
                key={getRowKey(item)} 
                className={`hover:bg-gray-50 transition-colors duration-150 ${onRowClick ? 'cursor-pointer' : ''}`}
                onClick={onRowClick ? () => onRowClick(item) : undefined}
              >
                {columns.map((col) => {
                  const cellContent = col.render ? col.render(item, index) : String((item as any)[col.key] ?? '');
                  const cellClassNameDynamic = typeof col.cellClassName === 'function' ? col.cellClassName(item) : col.cellClassName;
                  return (
                    <td
                      key={`${String(getRowKey(item))}-${String(col.key)}`}
                      className={`px-6 py-4 whitespace-nowrap text-sm text-gray-700 ${cellClassNameDynamic || ''}`}
                    >
                      {cellContent}
                    </td>
                  );
                })}
                {hasActions && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center space-x-2">
                    {onEdit && (
                       <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => { e.stopPropagation(); onEdit(item); }} 
                        aria-label={`Editar ${getRowKey(item)}`}
                        title="Editar"
                        className="text-blue-600 hover:text-blue-800 p-1"
                      >
                        <i className="fas fa-pencil-alt text-base"></i>
                      </Button>
                    )}
                    {onDelete && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => { e.stopPropagation(); onDelete(item); }} 
                        aria-label={`Eliminar ${getRowKey(item)}`}
                        title="Eliminar"
                        className="text-red-600 hover:text-red-800 p-1"
                      >
                        <i className="fas fa-trash-alt text-base"></i>
                      </Button>
                    )}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};