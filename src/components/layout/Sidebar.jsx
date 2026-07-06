import { useState, useEffect, useMemo, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { navItems } from '../../lib/constants';
import { cn } from '../../lib/utils';
import {
  GraduationCap,
  X,
  ChevronDown,
  ChevronRight,
  Search,
  Bell,
  AlertCircle,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { useEffectiveFlag } from '../../hooks/useFeatureFlags';
import { useUnreadCount } from '../../hooks/useNotifications';
import { useInvitations } from '../../hooks/useInvitations';
import { useHomework } from '../../hooks/useParentPortal';
import { useChildren } from '../../hooks/useParentPortal';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';

// Helper to flatten nav items for search (no change)
const flattenNavItems = (items, parent = null) => {
  let result = [];
  items.forEach(item => {
    const entry = { ...item, parent: parent?.name || null };
    if (item.children) {
      result.push(entry);
      result = result.concat(flattenNavItems(item.children, item));
    } else {
      result.push(entry);
    }
  });
  return result;
};

export function Sidebar() {
  const profile = useAuthStore((state) => state.profile);
  const role = profile?.role;
  const location = useLocation();
  const { sidebarOpen, toggleSidebar, closeSidebarOnMobile, isMobile } = useUIStore();

  // Feature flags (for business modules only)
  const { data: effectiveFlags, isLoading: flagsLoading } = useEffectiveFlag(role !== 'super_admin' ? 'all' : null);

  // Notification badges
  const { data: unreadCount = 0 } = useUnreadCount();
  const { data: invitations = [] } = useInvitations();
  const pendingInvitations = invitations.filter(i => i.status === 'pending').length;
  const { data: children = [] } = useChildren();
  const { data: homework = [] } = useHomework(children[0]?.id);

  // Build feature map
  const featureMap = useMemo(() => {
    const map = {};
    if (effectiveFlags && !flagsLoading) {
      effectiveFlags.forEach(flag => {
        map[flag.feature_key] = flag.effective_enabled;
      });
    }
    return map;
  }, [effectiveFlags, flagsLoading]);

  // Track expanded sections
  const [expandedSections, setExpandedSections] = useState(() => {
    try {
      const saved = localStorage.getItem('sidebar-expanded');
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  });

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const searchInputRef = useRef(null);

  // Flatten nav items once for search
  const flatNavItems = useMemo(() => flattenNavItems(navItems), []);

  // Handle search
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    const query = searchQuery.toLowerCase();
    const results = flatNavItems.filter(item =>
      item.name.toLowerCase().includes(query) ||
      (item.href && item.href.toLowerCase().includes(query))
    );
    setSearchResults(results.slice(0, 10));
  }, [searchQuery, flatNavItems]);

  const toggleSection = (sectionName) => {
    setExpandedSections(prev => {
      const newState = { ...prev, [sectionName]: !prev[sectionName] };
      localStorage.setItem('sidebar-expanded', JSON.stringify(newState));
      return newState;
    });
  };

  // Auto-expand sections containing current route
  useEffect(() => {
    const path = location.pathname;
    const newExpanded = { ...expandedSections };
    let changed = false;

    navItems.forEach(item => {
      if (item.children) {
        const hasActiveChild = item.children.some(child =>
          path === child.href || path.startsWith(child.href + '/')
        );
        if (hasActiveChild && !newExpanded[item.name]) {
          newExpanded[item.name] = true;
          changed = true;
        }
      }
    });

    if (changed) {
      setExpandedSections(newExpanded);
      localStorage.setItem('sidebar-expanded', JSON.stringify(newExpanded));
    }
  }, [location.pathname]);

  // Filter items based on role and feature flags
  const filteredNavItems = useMemo(() => {
    return navItems.filter((item) => {
      if (item.roles && !item.roles.includes(role)) return false;
      if (role !== 'super_admin' && item.featureKey) {
        if (flagsLoading) return false;
        if (featureMap[item.featureKey] === false) return false;
      }
      if (item.children) {
        const visibleChildren = item.children.filter(child => {
          if (child.roles && !child.roles.includes(role)) return false;
          if (role !== 'super_admin' && child.featureKey) {
            if (flagsLoading) return false;
            if (featureMap[child.featureKey] === false) return false;
          }
          return true;
        });
        if (visibleChildren.length === 0) return false;
        item._visibleChildren = visibleChildren;
      }
      return true;
    });
  }, [navItems, role, featureMap, flagsLoading]);

  // Close sidebar on mobile after navigation
  useEffect(() => {
    closeSidebarOnMobile();
  }, [location.pathname, closeSidebarOnMobile]);

  // Swipe to close on mobile
  const touchStartX = useRef(0);
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50 && isMobile && sidebarOpen) {
      toggleSidebar();
    }
  };

  // Get badge count for a specific item
  const getBadgeCount = (item) => {
    if (item.name === 'Notifications') return unreadCount;
    if (item.name === 'Invitations') return pendingInvitations;
    if (item.name === 'Homework') return homework.length;
    return 0;
  };

  // Keyboard shortcut for search focus (Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const renderNavItem = (item, depth = 0, isChild = false) => {
    const isActive = location.pathname === item.href || (item.href && location.pathname.startsWith(item.href + '/'));
    const hasChildren = item.children && item._visibleChildren && item._visibleChildren.length > 0;
    const isExpanded = expandedSections[item.name];
    const badgeCount = getBadgeCount(item);

    if (hasChildren) {
      return (
        <div key={item.name} className="space-y-1">
          <button
            onClick={() => toggleSection(item.name)}
            className={cn(
              "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 hover:bg-accent hover:text-accent-foreground",
              isActive && "bg-primary text-primary-foreground shadow-md shadow-primary/20"
            )}
            aria-expanded={isExpanded}
            aria-controls={`submenu-${item.name}`}
          >
            <span className="flex items-center gap-3">
              <item.icon className="h-4 w-4" />
              {item.name}
            </span>
            <span className="flex items-center gap-2">
              {badgeCount > 0 && (
                <Badge variant="destructive" className="h-5 min-w-[20px] px-1 text-[10px]">
                  {badgeCount}
                </Badge>
              )}
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </span>
          </button>
          {isExpanded && (
            <div
              id={`submenu-${item.name}`}
              className="ml-4 space-y-1 border-l-2 border-muted pl-2"
            >
              {item._visibleChildren.map(child => renderNavItem(child, depth + 1, true))}
            </div>
          )}
        </div>
      );
    }

    return (
      <NavLink
        key={item.href || item.name}
        to={item.href || '#'}
        className={({ isActive: active }) =>
          cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
            active
              ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
              : "hover:bg-accent hover:text-accent-foreground"
          )
        }
        onClick={() => {
          if (isMobile) toggleSidebar();
        }}
      >
        <span className="flex items-center gap-3">
          <item.icon className="h-4 w-4" />
          {item.name}
        </span>
        {badgeCount > 0 && (
          <Badge variant="destructive" className="h-5 min-w-[20px] px-1 text-[10px]">
            {badgeCount}
          </Badge>
        )}
      </NavLink>
    );
  };

  return (
    <>
      {/* Mobile overlay with swipe support */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50"
          onClick={toggleSidebar}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-background border-r transition-transform duration-300",
          isMobile ? (sidebarOpen ? "translate-x-0" : "-translate-x-full") : "translate-x-0"
        )}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="flex h-full flex-col">
          {/* Branding */}
          <div className="flex h-16 items-center justify-between border-b px-4 gap-2 bg-gradient-to-r from-indigo-50 to-white dark:from-slate-900 dark:to-slate-950">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg leading-none">AcademeOS</span>
                <span className="text-[10px] font-medium text-muted-foreground tracking-widest">INSTITUTE SUITE</span>
              </div>
            </div>
            {isMobile && (
              <button
                onClick={toggleSidebar}
                className="p-1 hover:bg-accent rounded-md"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Search Box */}
          <div className="p-3 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                type="search"
                placeholder="Search pages... (Ctrl+K)"
                className="pl-9 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search navigation"
              />
            </div>
            {searchResults.length > 0 && (
              <div className="absolute left-3 right-3 mt-1 bg-popover border rounded-md shadow-lg max-h-48 overflow-y-auto z-50">
                {searchResults.map((item) => (
                  <NavLink
                    key={item.href || item.name}
                    to={item.href || '#'}
                    className="flex items-center gap-3 px-3 py-2 hover:bg-accent text-sm"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                      if (isMobile) toggleSidebar();
                    }}
                  >
                    {item.icon && <item.icon className="h-4 w-4" />}
                    <span>{item.name}</span>
                    {item.parent && <span className="text-xs text-muted-foreground">— {item.parent}</span>}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          <nav className="flex-1 space-y-1 p-3 overflow-y-auto" role="menu">
            {filteredNavItems.map(item => renderNavItem(item))}
          </nav>

          {/* Footer */}
          <div className="border-t p-4">
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-2">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-yellow-500 text-[9px] font-bold text-white">✦</span>
              <div className="text-xs">
                <p className="font-medium">Role: {role || 'Unknown'}</p>
                <p className="text-muted-foreground">{profile?.tenant_id ? 'Tenant' : 'Platform'}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}