import { useState, useEffect, useCallback } from 'react';
import { PaginationControls } from './Pagination';
import { ListSkeleton } from './Skeleton';
import { debounce } from '../utils/performance';
import type { PaginationMeta } from '../utils/pagination';

interface PaginatedListProps {
  fetchData: (page: number, limit: number) => Promise<{
    data: any[];
    pagination: PaginationMeta;
  }>;
  renderItem: (item: any, index: number) => React.ReactNode;
  pageSize?: number;
  maxVisible?: number;
}

export function PaginatedList({
  fetchData,
  renderItem,
  pageSize = 20,
  maxVisible = 5,
}: PaginatedListProps) {
  const [data, setData] = useState<any[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: pageSize,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (page: number, limit: number) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetchData(page, limit);
      setData(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError('Failed to load data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchData]);

  // Debounced page change to prevent rapid requests
  const debouncedLoadData = useCallback(
    debounce((page: number, limit: number) => {
      loadData(page, limit);
    }, 300),
    [loadData]
  );

  useEffect(() => {
    loadData(1, pageSize);
  }, [fetchData, pageSize]);

  const handlePageChange = (page: number) => {
    debouncedLoadData(page, pageSize);
  };

  const handlePageSizeChange = (size: number) => {
    loadData(1, size);
  };

  if (loading && data.length === 0) {
    return <ListSkeleton count={pageSize} />;
  }

  if (error) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: '#dc2626',
      }}>
        {error}
        <button
          onClick={() => loadData(pagination.page, pageSize)}
          style={{
            marginLeft: '12px',
            padding: '8px 16px',
            borderRadius: '6px',
            border: '1px solid #dc2626',
            background: 'white',
            color: '#dc2626',
            cursor: 'pointer',
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Data List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {data.map((item, index) => (
          <div key={item.id || index}>
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <PaginationControls
          pagination={pagination}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          pageSize={pageSize}
          loading={loading}
          maxVisible={maxVisible}
        />
      )}

      {/* Empty State */}
      {data.length === 0 && !loading && (
        <div style={{
          padding: '48px',
          textAlign: 'center',
          color: '#6b7280',
        }}>
          No data available
        </div>
      )}
    </div>
  );
}

/**
 * Infinite Scroll Pagination Component
 */
export function InfiniteScrollList({
  fetchData,
  renderItem,
  pageSize = 20,
}: PaginatedListProps) {
  const [data, setData] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
<<<<<<< HEAD
  const [page, setPage] = useState(1);
=======
  const [cursor, setCursor] = useState<string | undefined>();
>>>>>>> 4e5ce8282a5d9078d90b5bbd30c7a32b1d02fe00
  const [error, setError] = useState<string | null>(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    setError(null);

    try {
<<<<<<< HEAD
      const response = await fetchData(page, pageSize);
      setData((prev) => [...prev, ...response.data]);
      setHasMore(response.pagination.hasNext);
      setPage(response.pagination.page + 1);
=======
      const response = await fetchData(pagination.page, pageSize);
      setData((prev) => [...prev, ...response.data]);
      setHasMore(response.pagination.hasNext);
      setCursor(response.pagination.nextCursor);
>>>>>>> 4e5ce8282a5d9078d90b5bbd30c7a32b1d02fe00
    } catch (err) {
      setError('Failed to load more data');
      console.error('Error loading more data:', err);
    } finally {
      setLoading(false);
    }
<<<<<<< HEAD
  }, [fetchData, page, pageSize, hasMore, loading]);
=======
  }, [fetchData, pageSize, hasMore, loading]);
>>>>>>> 4e5ce8282a5d9078d90b5bbd30c7a32b1d02fe00

  useEffect(() => {
    loadMore();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;

      if (scrollTop + clientHeight >= scrollHeight - 200) {
        loadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadMore]);

  if (error) {
    return (
      <div style={{
        padding: '24px',
        textAlign: 'center',
        color: '#dc2626',
      }}>
        {error}
      </div>
    );
  }

  return (
    <div>
      {/* Data List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {data.map((item, index) => (
          <div key={item.id || index}>
            {renderItem(item, index)}
          </div>
        ))}
      </div>

      {/* Loading Indicator */}
      {loading && (
        <div style={{
          padding: '24px',
          textAlign: 'center',
          color: '#6b7280',
        }}>
          Loading more...
        </div>
      )}

      {/* End of List */}
      {!hasMore && data.length > 0 && (
        <div style={{
          padding: '24px',
          textAlign: 'center',
          color: '#6b7280',
        }}>
          No more items
        </div>
      )}

      {/* Empty State */}
      {data.length === 0 && !loading && (
        <div style={{
          padding: '48px',
          textAlign: 'center',
          color: '#6b7280',
        }}>
          No data available
        </div>
      )}
    </div>
  );
}
