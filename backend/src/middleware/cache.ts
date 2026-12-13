import { Request, Response, NextFunction } from 'express';

/**
 * Cache control middleware
 * Sets Cache-Control headers for HTTP caching
 */
export function cacheControl(maxAge: number, options: { 
  public?: boolean;
  mustRevalidate?: boolean;
  staleWhileRevalidate?: number;
} = {}) {
  const {
    public: isPublic = true,
    mustRevalidate = false,
    staleWhileRevalidate,
  } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    const directives: string[] = [];

    if (isPublic) {
      directives.push('public');
    } else {
      directives.push('private');
    }

    directives.push(`max-age=${maxAge}`);

    if (mustRevalidate) {
      directives.push('must-revalidate');
    }

    if (staleWhileRevalidate) {
      directives.push(`stale-while-revalidate=${staleWhileRevalidate}`);
    }

    res.set('Cache-Control', directives.join(', '));
    next();
  };
}

/**
 * No-cache middleware
 * Disables caching for the route
 */
export function noCache(req: Request, res: Response, next: NextFunction): void {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
}

/**
 * ETag middleware
 * Generates ETag for response
 */
export function etag(req: Request, res: Response, next: NextFunction): void {
  res.set('ETag', `${Date.now()}`);
  next();
}
