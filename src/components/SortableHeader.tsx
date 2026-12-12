import type { CSSProperties } from 'react';

export type SortOrder = 'ASC' | 'DESC';

interface SortableHeaderProps {
  label: string;
  field: string;
  currentSort: string;
  currentOrder: SortOrder;
  onSort: (field: string) => void;
  className?: string;
  style?: CSSProperties;
}

export function SortableHeader({
  label,
  field,
  currentSort,
  currentOrder,
  onSort,
  className = '',
  style,
}: SortableHeaderProps) {
  const isActive = currentSort === field;
  const isAsc = isActive && currentOrder === 'ASC';
  const isDesc = isActive && currentOrder === 'DESC';

  return (
    <th
      onClick={() => onSort(field)}
      className={className}
      style={{ cursor: 'pointer', userSelect: 'none', ...style }}
      title={`Сортировать по: ${label}`}
    >
      <span className="d-inline-flex align-items-center gap-2">
        <span>{label}</span>
        <span
          className="d-inline-flex flex-column justify-content-center"
          style={{ fontSize: '0.58rem', lineHeight: 0.72, transform: 'translateY(1px)' }}
        >
          <i
            className={`bi bi-caret-up-fill ${isAsc ? 'text-success' : 'text-muted opacity-25'}`}
          ></i>
          <i
            className={`bi bi-caret-down-fill ${isDesc ? 'text-success' : 'text-muted opacity-25'}`}
          ></i>
        </span>
      </span>
    </th>
  );
}
