import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Loader2, AlertCircle, RefreshCw, Download } from 'lucide-react';
import { useTeacherPerformanceSummary } from '../hooks/useStaff';
import { toast } from 'sonner';

export function TeacherPerformanceSummary() {
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const { data: summary = [], isLoading, isError, refetch } = useTeacherPerformanceSummary(startDate, endDate);

  const handleExport = () => {
    if (summary.length === 0) {
      toast.error('No data to export.');
      return;
    }
    const headers = ['Teacher', 'Employee Code', 'Designation', 'Attendance %', 'Subjects', 'Batches', 'Assignments'];
    const rows = summary.map(r => [
      r.full_name,
      r.employee_code,
      r.designation,
      r.attendancePercentage,
      r.subjectCount,
      r.batchCount,
      r.assignmentCount,
    ]);
    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'teacher-performance-summary.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported successfully!');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load summary.</p>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Teacher Performance Summary</h1>
          <p className="text-muted-foreground">Attendance, assignments, and workload overview.</p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={summary.length === 0} className="gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Date Range */}
      <div className="flex flex-wrap gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Start Date</label>
          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">End Date</label>
          <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>

      <div className="text-sm text-muted-foreground">{summary.length} teachers</div>

      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          {summary.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No data found.</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Employee Code</TableHead>
                    <TableHead>Designation</TableHead>
                    <TableHead className="text-right">Attendance %</TableHead>
                    <TableHead className="text-right">Subjects</TableHead>
                    <TableHead className="text-right">Batches</TableHead>
                    <TableHead className="text-right">Assignments</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.full_name}</TableCell>
                      <TableCell>{r.employee_code}</TableCell>
                      <TableCell>{r.designation}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={r.attendancePercentage >= 85 ? 'default' : r.attendancePercentage >= 70 ? 'secondary' : 'destructive'}>
                          {r.attendancePercentage}%
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{r.subjectCount}</TableCell>
                      <TableCell className="text-right">{r.batchCount}</TableCell>
                      <TableCell className="text-right">{r.assignmentCount}</TableCell>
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