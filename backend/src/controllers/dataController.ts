import { Request, Response } from 'express';
import { query } from '../utils/dbPool';
import {
  parsePaginationParams,
  buildOrderByClause,
  createPaginatedResponse,
  getPaginationSQL,
  getCountQuery,
  validatePaginationParams,
} from '../utils/pagination';

/**
 * Example: Get paginated list of members
 * This demonstrates how to use pagination with database queries
 */
export async function getMembers(req: Request, res: Response): Promise<void> {
  try {
    // Parse and validate pagination parameters
    const { page, limit, offset, sortBy, sortOrder } = parsePaginationParams(req.query);
    const validation = validatePaginationParams(req.query);

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: 'Invalid pagination parameters',
        errors: validation.errors,
      });
      return;
    }

    // Build base query
    const baseQuery = 'SELECT * FROM members';
    const orderBy = buildOrderByClause(sortBy, sortOrder);
    const pagination = getPaginationSQL(limit, offset);

    // Execute main query
    const dataQuery = `${baseQuery} ${orderBy} ${pagination}`;
    const dataResult = await query(dataQuery);

    // Get total count
    const countQuery = getCountQuery(baseQuery);
    const countResult = await query(countQuery);
    const total = parseInt(countResult.rows[0].total);

    // Create paginated response
    const response = createPaginatedResponse(dataResult.rows, page, limit, total);

    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching members:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching members',
    });
  }
}

/**
 * Example: Search with pagination
 */
export async function searchMembers(req: Request, res: Response): Promise<void> {
  try {
    const { page, limit, offset, sortBy, sortOrder } = parsePaginationParams(req.query);
    const searchTerm = req.query.q as string;

    if (!searchTerm) {
      res.status(400).json({
        success: false,
        message: 'Search term is required',
      });
      return;
    }

    // Build search query with pagination
    const baseQuery = `
      SELECT * FROM members 
      WHERE name ILIKE $1 OR email ILIKE $1
    `;
    const orderBy = buildOrderByClause(sortBy, sortOrder);
    const pagination = getPaginationSQL(limit, offset);

    const dataQuery = `${baseQuery} ${orderBy} ${pagination}`;
    const dataResult = await query(dataQuery, [`%${searchTerm}%`]);

    // Get total count for search results
    const countQuery = getCountQuery(baseQuery);
    const countResult = await query(countQuery, [`%${searchTerm}%`]);
    const total = parseInt(countResult.rows[0].total);

    const response = createPaginatedResponse(dataResult.rows, page, limit, total);

    res.status(200).json(response);
  } catch (error) {
    console.error('Error searching members:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching members',
    });
  }
}

/**
 * Example: Cursor-based pagination for infinite scroll
 */
export async function getMembersCursor(req: Request, res: Response): Promise<void> {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const cursor = req.query.cursor as string;

    // Fetch one extra item to determine if there's more
    const queryText = cursor
      ? `SELECT * FROM members WHERE id > $1 ORDER BY id ASC LIMIT $2 + 1`
      : `SELECT * FROM members ORDER BY id ASC LIMIT $1 + 1`;

    const params = cursor ? [cursor, limit] : [limit];
    const result = await query(queryText, params);

    const items = result.rows.slice(0, limit);
    const hasMore = result.rows.length > limit;
    const nextCursor = hasMore ? items[items.length - 1].id : undefined;

    res.status(200).json({
      success: true,
      data: items,
      pagination: {
        nextCursor,
        hasMore,
      },
    });
  } catch (error) {
    console.error('Error fetching members with cursor:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching members',
    });
  }
}

export default {
  getMembers,
  searchMembers,
  getMembersCursor,
};
