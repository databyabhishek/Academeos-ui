import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Search, Loader2, AlertCircle, RefreshCw, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePendingFeesReport } from '../hooks/useFees';        // <-- CORRECT
import { useStudents } from '../hooks/useStudents';              // <-- CORRECT
import { toast } from 'sonner';

const ITEMS_PER_PAGE = 10;

export function PendingFeesReport() {
  const [searchTerm, setSearchTerm] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const { data: students = [] } = useStudents();
  const { data: pendingFees = [], isLoading, isError, refetch } = usePendingFeesReport(
    { batch: batchFilter, status: statusFilter, fromDate: dateFrom, toDate: dateTo },
    { limit: ITEMS_PER_PAGE, offset: (currentPage - 1) * ITEMS_PER_PAGE }
  );

  // Get unique batches
  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  // Filter by search (client-side)
  const filtered = pendingFees.filter(record =>
    record.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.student?.batch?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.fee_structure?.fee_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error('No data to export.');
      return;
    }
    const headers = ['Student', 'Batch', 'Fee', 'Total', 'Paid', 'Balance', 'Due Date', 'Days Overdue', 'Status'];
    const rows = filtered.map(r => [
      r.student?.name || 'N/A',
      r.student?.batch || 'N/A',
      r.fee_structure?.fee_name || 'N/A',
      r.total_amount,
      r.amount_paid,
      r.balance_amount,
      r.due_date || 'N/A',
      r.days_overdue,
      r.payment_status
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'pending-fees-report.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported successfully!');
  };

  const getStatusBadge = (status) => {
    const variants = {
      'Pending': 'outline',
      'Partial': 'secondary',
      'Overdue': 'destructive',
      'Paid': 'default'
    };
    return variants[status] || 'outline';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load pending fees report.</p>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pending Fees Report</h1>
          <p className="text-muted-foreground">View all students with outstanding fee balances.</p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={filtered.length === 0} className="gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Search</label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Student or fee..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Batch</label>
          <Select value={batchFilter} onValueChange={setBatchFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Batches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Batches</SelectItem>
              {batches.map((b) => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Status</label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Partial">Partial</SelectItem>
              <SelectItem value="Overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">From Date</label>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">To Date</label>
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>
      </div>

      {/* Count */}
      <div className="text-sm text-muted-foreground">
        {filtered.length} pending fee record{filtered.length !== 1 ? 's' : ''}
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Fee Records</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No pending fees found matching your criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead className="text-right">Days Overdue</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.student?.name}</TableCell>
                      <TableCell>{record.student?.batch}</TableCell>
                      <TableCell>{record.fee_structure?.fee_name}</TableCell>
                      <TableCell className="text-right">₹{record.total_amount.toLocaleString()}</TableCell>
                      <TableCell className="text-right">₹{record.amount_paid.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-bold text-red-600">
                        ₹{record.balance_amount.toLocaleString()}
                      </TableCell>
                      <TableCell>{record.due_date ? new Date(record.due_date).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell className="text-right font-medium">
                        {record.days_overdue > 0 ? `${record.days_overdue} days` : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadge(record.payment_status)}>
                          {record.payment_status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination (simple) */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Page {currentPage}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={filtered.length < ITEMS_PER_PAGE}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}