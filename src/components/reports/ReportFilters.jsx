import { useState } from 'react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Label } from '../ui/label';
import { CalendarIcon, Filter, X } from 'lucide-react';
import { useStudents } from '../../hooks/useStudents';

export function ReportFilters({ onApply, onReset, initialFilters = {} }) {
  const [filters, setFilters] = useState({
    search: initialFilters.search || '',
    batch: initialFilters.batch || '',
    fromDate: initialFilters.fromDate || '',
    toDate: initialFilters.toDate || '',
    status: initialFilters.status || '',
    limit: initialFilters.limit || 20,
  });

  const { data: students = [] } = useStudents();
  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  const handleChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onApply(filters);
  };

  const handleReset = () => {
    const empty = { search: '', batch: '', fromDate: '', toDate: '', status: '', limit: 20 };
    setFilters(empty);
    onReset(empty);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-muted/30 rounded-lg">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1">
          <Label htmlFor="search">Search</Label>
          <Input
            id="search"
            placeholder="Name, admission no..."
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="batch">Batch</Label>
          <Select value={filters.batch} onValueChange={(val) => handleChange('batch', val)}>
            <SelectTrigger>
              <SelectValue placeholder="All batches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All</SelectItem>
              {batches.map((b) => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="status">Status</Label>
          <Select value={filters.status} onValueChange={(val) => handleChange('status', val)}>
            <SelectTrigger>
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="limit">Per Page</Label>
          <Select value={String(filters.limit)} onValueChange={(val) => handleChange('limit', Number(val))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="fromDate">From Date</Label>
          <Input
            id="fromDate"
            type="date"
            value={filters.fromDate}
            onChange={(e) => handleChange('fromDate', e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="toDate">To Date</Label>
          <Input
            id="toDate"
            type="date"
            value={filters.toDate}
            onChange={(e) => handleChange('toDate', e.target.value)}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2 pt-2">
        <Button type="submit" className="gap-2">
          <Filter className="h-4 w-4" /> Apply Filters
        </Button>
        <Button type="button" variant="outline" onClick={handleReset} className="gap-2">
          <X className="h-4 w-4" /> Reset
        </Button>
      </div>
    </form>
  );
}