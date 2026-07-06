import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { navItems } from '../../lib/constants';
import { useMemo } from 'react';

// Helper to find the path in nav tree
const findPath = (items, href, breadcrumbs = []) => {
  for (const item of items) {
    const newBreadcrumbs = [...breadcrumbs, item];
    if (item.href === href) {
      return newBreadcrumbs;
    }
    if (item.children) {
      const result = findPath(item.children, href, newBreadcrumbs);
      if (result) return result;
    }
  }
  return null;
};

export function Breadcrumbs() {
  const location = useLocation();

  const breadcrumbs = useMemo(() => {
    // Start with the main nav items
    const path = findPath(navItems, location.pathname);
    if (path) {
      return path;
    }
    // If not found in nav, use location segments
    const segments = location.pathname.split('/').filter(Boolean);
    return segments.map((seg, idx) => ({
      name: seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' '),
      href: '/' + segments.slice(0, idx + 1).join('/'),
    }));
  }, [location.pathname]);

  if (breadcrumbs.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-4">
      <ol className="flex items-center gap-2 flex-wrap">
        <li>
          <Link to="/" className="hover:text-primary flex items-center gap-1">
            <Home className="h-3.5 w-3.5" />
            <span className="sr-only">Home</span>
          </Link>
        </li>
        {breadcrumbs.map((crumb, idx) => {
          const isLast = idx === breadcrumbs.length - 1;
          return (
            <li key={idx} className="flex items-center gap-2">
              <ChevronRight className="h-3.5 w-3.5" />
              {isLast ? (
                <span className="font-medium text-foreground">{crumb.name}</span>
              ) : (
                <Link to={crumb.href} className="hover:text-primary">
                  {crumb.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}