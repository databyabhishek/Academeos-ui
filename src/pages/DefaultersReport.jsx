import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Search, Loader2, AlertCircle, RefreshCw, Download, Phone } from 'lucide-react';
import { useDefaulters } from '../hooks/useFees';                // <-- CORRECT
import { useStudents } from '../hooks/useStudents';              // <-- CORRECT
import { toast } from 'sonner';

export function DefaultersReport() {
  const [searchTerm, setSearchTerm] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [minDaysOverdue, setMinDaysOverdue] = useState('');

  const { data: students = [] } = useStudents();
  const { data: defaulters = [], isLoading, isError, refetch } = useDefaulters({
    batch: batchFilter,
    minDaysOverdue: minDaysOverdue ? parseInt(minDaysOverdue) : undefined,
  });

  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  const filtered = defaulters.filter(d =>
    d.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.student?.batch?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.error('No data to export.');
      return;
    }
    const headers = ['Student', 'Batch', 'Total Overdue', 'Days Overdue', 'Guardian Phone'];
    const rows = filtered.map(d => [
      d.student?.name || 'N/A',
      d.student?.batch || 'N/A',
      d.totalOverdue,
      d.daysOverdue,
      d.student?.guardian_phone || 'N/A'
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'defaulters-report.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported successfully!');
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
        <p className="text-red-600 font-medium">Failed to load defaulters report.</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Defaulters Report</h1>
          <p className="text-muted-foreground">Students with overdue fee payments.</p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={filtered.length === 0} className="gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Search</label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Student or batch..."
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
          <label className="text-sm font-medium">Min Days Overdue</label>
          <Input
            type="number"
            placeholder="e.g., 30"
            value={minDaysOverdue}
            onChange={(e) => setMinDaysOverdue(e.target.value)}
            min="0"
          />
        </div>
      </div>

      {/* Count */}
      <div className="text-sm text-muted-foreground">
        {filtered.length} defaulter{filtered.length !== 1 ? 's' : ''}
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Overdue Students</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No defaulters found matching your criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead className="text-right">Total Overdue</TableHead>
                    <TableHead className="text-right">Days Overdue</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Fee Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((defaulter) => (
                    <TableRow key={defaulter.student.id}>
                      <TableCell className="font-medium">{defaulter.student.name}</TableCell>
                      <TableCell>{defaulter.student.batch}</TableCell>
                      <TableCell className="text-right font-bold text-red-600">
                        ₹{defaulter.totalOverdue.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={defaulter.daysOverdue > 30 ? 'destructive' : 'secondary'}>
                          {defaulter.daysOverdue} days
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{defaulter.student.guardian_phone || 'N/A'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <ul className="text-xs list-disc list-inside text-muted-foreground">
                          {defaulter.feeRecords.map((fee, i) => (
                            <li key={i}>
                              {fee.fee_name}: ₹{fee.balance} (due {new Date(fee.due_date).toLocaleDateString()})
                            </li>
                          ))}
                        </ul>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}