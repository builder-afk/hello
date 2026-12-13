import { memo } from 'react';
import { generatePageNumbers } from '../utils/pagination';
import type { PaginationMeta } from '../utils/pagination';

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  loading?: boolean;
  maxVisible?: number;
}

export const Pagination = memo(function Pagination({
  pagination,
  onPageChange,
  loading = false,
  maxVisible = 5,
}: PaginationProps) {
  const { page, totalPages, hasNext, hasPrev } = pagination;

  if (totalPages <= 1) {
    return null;
  }

  const pageNumbers = generatePageNumbers(page, totalPages, maxVisible);

  const handlePageChange = (newPage: number) => {
    if (newPage !== page && !loading) {
      onPageChange(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      marginTop: '24px',
      padding: '16px',
    }}>
      {/* Previous Button */}
      <button
        onClick={() => handlePageChange(page - 1)}
        disabled={!hasPrev || loading}
        style={{
          padding: '8px 16px',
          borderRadius: '6px',
          border: '1px solid #e5e7eb',
          background: hasPrev && !loading ? 'white' : '#f3f4f6',
          color: hasPrev && !loading ? '#374151' : '#9ca3af',
          cursor: hasPrev && !loading ? 'pointer' : 'not-allowed',
          fontSize: '14px',
        }}
      >
        Previous
      </button>

      {/* Page Numbers */}
      {pageNumbers.map((pageNum, index) => (
        <button
          key={index}
          onClick={() => typeof pageNum === 'number' && handlePageChange(pageNum)}
          disabled={pageNum === '...' || loading}
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            border: pageNum === page ? '1px solid #4d6a10' : '1px solid #e5e7eb',
            background: pageNum === page ? '#4d6a10' : 'white',
            color: pageNum === page ? 'white' : '#374151',
            cursor: pageNum === '...' || loading ? 'default' : 'pointer',
            fontSize: '14px',
            minWidth: '40px',
          }}
        >
          {pageNum}
        </button>
      ))}

      {/* Next Button */}
      <button
        onClick={() => handlePageChange(page + 1)}
        disabled={!hasNext || loading}
        style={{
          padding: '8px 16px',
          borderRadius: '6px',
          border: '1px solid #e5e7eb',
          background: hasNext && !loading ? 'white' : '#f3f4f6',
          color: hasNext && !loading ? '#374151' : '#9ca3af',
          cursor: hasNext && !loading ? 'pointer' : 'not-allowed',
          fontSize: '14px',
        }}
      >
        Next
      </button>

      {/* Page Info */}
      <span style={{
        marginLeft: '16px',
        fontSize: '14px',
        color: '#6b7280',
      }}>
        Page {page} of {totalPages}
      </span>
    </div>
  );
});

interface PageSizeSelectorProps {
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  options?: number[];
}

export const PageSizeSelector = memo(function PageSizeSelector({
  pageSize,
  onPageSizeChange,
  options = [10, 20, 50, 100],
}: PageSizeSelectorProps) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#6b7280',
    }}>
      <span>Show:</span>
      <select
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        style={{
          padding: '6px 12px',
          borderRadius: '6px',
          border: '1px solid #e5e7eb',
          background: 'white',
          fontSize: '14px',
          cursor: 'pointer',
        }}
      >
        {options.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
      <span>per page</span>
    </div>
  );
});

interface PaginationControlsProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSize: number;
  loading?: boolean;
  maxVisible?: number;
  pageSizeOptions?: number[];
}

export const PaginationControls = memo(function PaginationControls({
  pagination,
  onPageChange,
  onPageSizeChange,
  pageSize,
  loading = false,
  maxVisible = 5,
  pageSizeOptions = [10, 20, 50, 100],
}: PaginationControlsProps) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: '24px',
      padding: '16px',
      borderTop: '1px solid #e5e7eb',
    }}>
      <PageSizeSelector
        pageSize={pageSize}
        onPageSizeChange={onPageSizeChange}
        options={pageSizeOptions}
      />

      <Pagination
        pagination={pagination}
        onPageChange={onPageChange}
        loading={loading}
        maxVisible={maxVisible}
      />
    </div>
  );
});
