import React from 'react';
import { Input } from './input';
import { Button } from './button';
import { Search, Filter, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export function FilterBar({ searchPlaceholder, onSearch, onReset, children, className }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-4 p-4 bg-muted/30 rounded-lg", className)}>
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={searchPlaceholder || "Search..."}
          className="pl-9"
          onChange={(e) => onSearch && onSearch(e.target.value)}
        />
      </div>
      {children}
      {onReset && (
        <Button variant="outline" size="sm" onClick={onReset} className="gap-1">
          <X className="h-4 w-4" /> Reset
        </Button>
      )}
    </div>
  );
}