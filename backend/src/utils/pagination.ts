/**
 * Pagination utilities
 * Provides helper functions for paginated API responses
 */

export interface PaginationParams {
  page?: number;
  limit?: number;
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
 * Parse pagination parameters from request query
 */
export function parsePaginationParams(query: any): {
  page: number;
  limit: number;
  offset: number;
  sortBy?: string;
  sortOrder: 'asc' | 'desc';
} {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20)); // Max 100 items per page
  const offset = (page - 1) * limit;
  const sortBy = query.sortBy;
  const sortOrder = (query.sortOrder || 'asc') as 'asc' | 'desc';

  return { page, limit, offset, sortBy, sortOrder };
}

/**
 * Build ORDER BY clause for SQL queries
 */
export function buildOrderByClause(sortBy?: string, sortOrder: 'asc' | 'desc' = 'asc'): string {
  if (!sortBy) {
    return '';
  }

  // Prevent SQL injection by whitelisting allowed columns
  const allowedColumns = ['id', 'name', 'email', 'created_at', 'updated_at'];
  const column = allowedColumns.includes(sortBy) ? sortBy : 'id';

  return `ORDER BY ${column} ${sortOrder.toUpperCase()}`;
}

/**
 * Build pagination metadata
 */
export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

/**
 * Create paginated response
 */
export function createPaginatedResponse<T>(
  data: T[],
  page: number,
  limit: number,
  total: number
): PaginatedResponse<T> {
  return {
    success: true,
    data,
    pagination: buildPaginationMeta(page, limit, total),
  };
}

/**
 * Get pagination SQL (for PostgreSQL)
 */
export function getPaginationSQL(limit: number, offset: number): string {
  return `LIMIT ${limit} OFFSET ${offset}`;
}

/**
 * Get total count query wrapper
 */
export function getCountQuery(baseQuery: string): string {
  return `SELECT COUNT(*) as total FROM (${baseQuery}) as count_table`;
}

/**
 * Validate pagination parameters
 */
export function validatePaginationParams(params: PaginationParams): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (params.page !== undefined && (params.page < 1 || !Number.isInteger(params.page))) {
    errors.push('Page must be a positive integer');
  }

  if (params.limit !== undefined) {
    if (params.limit < 1 || !Number.isInteger(params.limit)) {
      errors.push('Limit must be a positive integer');
    } else if (params.limit > 100) {
      errors.push('Limit cannot exceed 100');
    }
  }

  if (params.sortOrder !== undefined && params.sortOrder && !['asc', 'desc'].includes(params.sortOrder)) {
    errors.push('Sort order must be either "asc" or "desc"');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Cursor-based pagination (for infinite scroll)
 */
export interface CursorPaginationParams {
  cursor?: string;
  limit: number;
}

export interface CursorPaginationMeta {
  nextCursor?: string;
  hasMore: boolean;
}

export function parseCursorPagination(query: any): {
  cursor?: string;
  limit: number;
} {
  const cursor = query.cursor;
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));

  return { cursor, limit };
}

export function createCursorPaginationMeta(
  items: any[],
  limit: number
): CursorPaginationMeta {
  const hasMore = items.length === limit;
  const nextCursor = hasMore ? items[items.length - 1].id : undefined;

  return {
    nextCursor,
    hasMore,
  };
}

/**
 * Generate SQL for cursor-based pagination
 */
export function getCursorPaginationSQL(cursor: string | undefined, limit: number): string {
  let sql = `LIMIT ${limit + 1}`; // Fetch one extra to determine if there's more

  if (cursor) {
    sql = `WHERE id > '${cursor}' ${sql}`;
  }

  return sql;
}

export default {
  parsePaginationParams,
  buildOrderByClause,
  buildPaginationMeta,
  createPaginatedResponse,
  getPaginationSQL,
  getCountQuery,
  validatePaginationParams,
  parseCursorPagination,
  createCursorPaginationMeta,
  getCursorPaginationSQL,
};
