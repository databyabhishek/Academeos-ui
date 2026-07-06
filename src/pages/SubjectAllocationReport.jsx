import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { AlertCircle, RefreshCw, Download, AlertTriangle } from 'lucide-react';
import { useSubjectAllocationReport } from '../hooks/useStaff';
import { toast } from 'sonner';

export function SubjectAllocationReport() {
  const { data: report, isLoading, isError, refetch } = useSubjectAllocationReport();

  const handleExport = () => {
    if (!report) return;
    const data = Object.entries(report.allocations).flatMap(([batch, info]) =>
      info.teachers.map(t => ({
        batch,
        teacher: t.teacherName,
        subject: t.subject,
      }))
    );
    if (data.length === 0) {
      toast.error('No data to export.');
      return;
    }
    const headers = ['Batch', 'Teacher', 'Subject'];
    const rows = data.map(d => [d.batch, d.teacher, d.subject]);
    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'subject-allocation-report.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported successfully!');
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load report.</p>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  if (!report) return null;

  const { allocations, unassignedSubjects, duplicates } = report;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Subject Allocation Report</h1>
          <p className="text-muted-foreground">Subjects and teacher assignments per batch.</p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={!allocations || Object.keys(allocations).length === 0} className="gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Batches</CardTitle>
            <span className="text-2xl font-bold">{Object.keys(allocations).length}</span>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Unassigned</CardTitle>
            <span className="text-2xl font-bold text-red-600">{unassignedSubjects.length}</span>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Duplicate Assignments</CardTitle>
            <span className="text-2xl font-bold text-yellow-600">{duplicates.length}</span>
          </CardHeader>
        </Card>
      </div>

      {/* Unassigned warning */}
      {unassignedSubjects.length > 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg flex items-center gap-3 text-yellow-800 dark:text-yellow-300">
          <AlertTriangle className="h-5 w-5" />
          <span>{unassignedSubjects.length} batch(es) have no teacher assigned: {unassignedSubjects.join(', ')}</span>
        </div>
      )}

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Batch-Teacher Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(allocations).length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No data found.</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch</TableHead>
                    <TableHead>Teacher(s)</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(allocations).map(([batch, info]) => (
                    <TableRow key={batch}>
                      <TableCell className="font-medium">{batch}</TableCell>
                      <TableCell>
                        {info.teachers.length === 0 ? (
                          <Badge variant="destructive">Unassigned</Badge>
                        ) : (
                          info.teachers.map((t, idx) => (
                            <Badge key={idx} variant="secondary" className="mr-1">{t.teacherName}</Badge>
                          ))
                        )}
                      </TableCell>
                      <TableCell>
                        {info.teachers.length > 0 ? info.teachers.map(t => t.subject).join(', ') : '-'}
                      </TableCell>
                      <TableCell>
                        {info.teachers.length === 0 ? (
                          <Badge variant="destructive">Unassigned</Badge>
                        ) : info.teachers.length === 1 ? (
                          <Badge variant="default">Assigned</Badge>
                        ) : (
                          <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Duplicate</Badge>
                        )}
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