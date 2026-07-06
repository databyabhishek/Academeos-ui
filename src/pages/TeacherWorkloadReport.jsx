import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Loader2, AlertCircle, RefreshCw, Download } from 'lucide-react';
import { useTeacherWorkloadReport, useTeachers } from '../hooks/useStaff';
import { toast } from 'sonner';

export function TeacherWorkloadReport() {
  const [selectedTeacher, setSelectedTeacher] = useState('');

  const { data: teachers = [] } = useTeachers({ designation: 'Teacher' });
  const { data: report = [], isLoading, isError, refetch } = useTeacherWorkloadReport(selectedTeacher || null);

  const handleExport = () => {
    if (report.length === 0) {
      toast.error('No data to export.');
      return;
    }
    const headers = ['Teacher', 'Employee Code', 'Subjects', 'Batches', 'Students', 'Weekly Load', 'Daily Load'];
    const rows = report.map(r => [
      r.full_name,
      r.employee_code,
      r.subjects.join(', '),
      r.batches.join(', '),
      r.totalStudents,
      r.weeklyLoad,
      r.dailyLoad,
    ]);
    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'teacher-workload-report.csv';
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
        <p className="text-red-600 font-medium">Failed to load report.</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Teacher Workload Report</h1>
          <p className="text-muted-foreground">Subjects, batches, and teaching load.</p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={report.length === 0} className="gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="w-full sm:w-64">
        <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
          <SelectTrigger>
            <SelectValue placeholder="All Teachers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Teachers</SelectItem>
            {teachers.map(t => (
              <SelectItem key={t.id} value={t.id}>{t.full_name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="text-sm text-muted-foreground">{report.length} teachers</div>

      <Card>
        <CardHeader>
          <CardTitle>Workload Summary</CardTitle>
        </CardHeader>
        <CardContent>
          {report.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No data found.</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Employee Code</TableHead>
                    <TableHead>Subjects</TableHead>
                    <TableHead>Batches</TableHead>
                    <TableHead className="text-right">Students</TableHead>
                    <TableHead className="text-right">Weekly Load</TableHead>
                    <TableHead className="text-right">Daily Load</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.full_name}</TableCell>
                      <TableCell>{r.employee_code}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {r.subjects.map((s, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">{s}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {r.batches.map((b, i) => (
                            <Badge key={i} variant="outline" className="text-xs">{b}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{r.totalStudents}</TableCell>
                      <TableCell className="text-right font-bold">{r.weeklyLoad} hrs</TableCell>
                      <TableCell className="text-right">{r.dailyLoad} hrs</TableCell>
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