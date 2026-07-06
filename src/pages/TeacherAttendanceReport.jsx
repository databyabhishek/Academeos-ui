import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Search, Loader2, AlertCircle, RefreshCw, Download } from 'lucide-react';
import { useTeacherAttendanceReport, useTeachers } from '../hooks/useStaff';
import { useStudents } from '../hooks/useStudents';
import { toast } from 'sonner';

export function TeacherAttendanceReport() {
  const [teacherId, setTeacherId] = useState('');
  const [designation, setDesignation] = useState('all');
  const [batch, setBatch] = useState('');
  const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const { data: teachers = [] } = useTeachers({ designation: 'Teacher' });
  const { data: students = [] } = useStudents();
  const { data: report = [], isLoading, isError, refetch } = useTeacherAttendanceReport({
    teacherId: teacherId || undefined,
    designation: designation === 'all' ? undefined : designation,
    batch: batch || undefined,
    startDate,
    endDate,
  });

  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  const handleExport = () => {
    if (report.length === 0) {
      toast.error('No data to export.');
      return;
    }
    const headers = ['Teacher', 'Employee Code', 'Designation', 'Total Days', 'Present', 'Absent', 'Leave', 'Late', 'Attendance %'];
    const rows = report.map(r => [
      r.full_name,
      r.employee_code,
      r.designation,
      r.totalDays,
      r.present,
      r.absent,
      r.leave,
      r.late,
      r.percentage,
    ]);
    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'teacher-attendance-report.csv';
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
          <h1 className="text-3xl font-bold tracking-tight">Teacher Attendance Report</h1>
          <p className="text-muted-foreground">Detailed attendance analysis for teachers.</p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={report.length === 0} className="gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Teacher</label>
          <Select value={teacherId} onValueChange={setTeacherId}>
            <SelectTrigger>
              <SelectValue placeholder="All Teachers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All</SelectItem>
              {teachers.map(t => (
                <SelectItem key={t.id} value={t.id}>{t.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Designation</label>
          <Select value={designation} onValueChange={setDesignation}>
            <SelectTrigger>
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="Principal">Principal</SelectItem>
              <SelectItem value="Teacher">Teacher</SelectItem>
              <SelectItem value="Accountant">Accountant</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Batch</label>
          <Select value={batch} onValueChange={setBatch}>
            <SelectTrigger>
              <SelectValue placeholder="All Batches" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All</SelectItem>
              {batches.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Date Range</label>
          <div className="flex gap-2">
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Count */}
      <div className="text-sm text-muted-foreground">{report.length} teachers</div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Summary</CardTitle>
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
                    <TableHead>Designation</TableHead>
                    <TableHead className="text-right">Total Days</TableHead>
                    <TableHead className="text-right">Present</TableHead>
                    <TableHead className="text-right">Absent</TableHead>
                    <TableHead className="text-right">Leave</TableHead>
                    <TableHead className="text-right">Late</TableHead>
                    <TableHead className="text-right">Attendance %</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.full_name}</TableCell>
                      <TableCell>{r.employee_code}</TableCell>
                      <TableCell>{r.designation}</TableCell>
                      <TableCell className="text-right">{r.totalDays}</TableCell>
                      <TableCell className="text-right text-green-600">{r.present}</TableCell>
                      <TableCell className="text-right text-red-600">{r.absent}</TableCell>
                      <TableCell className="text-right text-yellow-600">{r.leave}</TableCell>
                      <TableCell className="text-right text-blue-600">{r.late}</TableCell>
                      <TableCell className="text-right font-bold">
                        <Badge variant={r.percentage >= 85 ? 'default' : r.percentage >= 70 ? 'secondary' : 'destructive'}>
                          {r.percentage}%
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
    </div>
  );
}