/**
 * Frontend pagination utilities
 */

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
}

/**
 * Calculate total pages
 */
export function calculateTotalPages(total: number, limit: number): number {
  return Math.ceil(total / limit);
}

/**
 * Generate page numbers for pagination UI
 * Shows current page, first, last, and surrounding pages
 */
export function generatePageNumbers(
  currentPage: number,
  totalPages: number,
  maxVisible: number = 5
): (number | string)[] {
  const pages: (number | string)[] = [];

  if (totalPages <= maxVisible) {
    // Show all pages if total is less than maxVisible
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    // Always show first page
    pages.push(1);

    // Show ellipsis if needed
    if (currentPage > 3) {
      pages.push('...');
    }

    // Show pages around current page
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    // Show ellipsis if needed
    if (currentPage < totalPages - 2) {
      pages.push('...');
    }

    // Always show last page
    pages.push(totalPages);
  }

  return pages;
}

/**
 * Debounce pagination navigation to prevent rapid clicks
 */
export function debouncePagination(callback: (page: number) => void, delay: number = 300) {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return (page: number) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => callback(page), delay);
  };
}

/**
 * Prefetch next page data
 */
export async function prefetchNextPage<T>(
  fetchFunction: (page: number) => Promise<PaginatedResponse<T>>,
  currentPage: number,
  totalPages: number
): Promise<void> {
  if (currentPage < totalPages) {
    try {
      await fetchFunction(currentPage + 1);
    } catch (error) {
      console.error('Error prefetching next page:', error);
    }
  }
}

/**
 * Infinite scroll pagination utilities
 */
export interface InfiniteScrollOptions {
  threshold?: number;
  rootMargin?: string;
}

export function setupInfiniteScroll(
  callback: () => void,
  options: InfiniteScrollOptions = {}
): () => void {
<<<<<<< HEAD
  const { threshold = 0, rootMargin = '0px' } = options;
=======
  const { threshold = 100, rootMargin = '0px' } = options;
>>>>>>> 4e5ce8282a5d9078d90b5bbd30c7a32b1d02fe00

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        callback();
      }
    },
    {
      rootMargin,
<<<<<<< HEAD
      threshold,
=======
      threshold: 0, // Trigger as soon as element is visible
>>>>>>> 4e5ce8282a5d9078d90b5bbd30c7a32b1d02fe00
    }
  );

  return () => observer.disconnect();
}

/**
 * Cursor-based pagination for infinite scroll
 */
export interface CursorPaginationParams {
  cursor?: string;
  limit: number;
}

export interface CursorPaginationMeta {
  nextCursor?: string;
  hasMore: boolean;
}

export interface CursorPaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: CursorPaginationMeta;
}

/**
 * Merge new data with existing data for infinite scroll
 */
export function mergePaginatedData<T>(
  existingData: T[],
  newData: T[],
  dedupKey: keyof T = 'id' as keyof T
): T[] {
  const existingIds = new Set(existingData.map((item) => String(item[dedupKey])));
  const uniqueNewData = newData.filter(
    (item) => !existingIds.has(String(item[dedupKey]))
  );

  return [...existingData, ...uniqueNewData];
}

/**
 * Calculate scroll position percentage
 */
export function getScrollPercentage(): number {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight;
  const clientHeight = document.documentElement.clientHeight;

  return (scrollTop / (scrollHeight - clientHeight)) * 100;
}

/**
 * Check if user is near bottom of page
 */
export function isNearBottom(threshold: number = 80): boolean {
  return getScrollPercentage() >= threshold;
}

export default {
  calculateTotalPages,
  generatePageNumbers,
  debouncePagination,
  prefetchNextPage,
  setupInfiniteScroll,
  mergePaginatedData,
  getScrollPercentage,
  isNearBottom,
};
