import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { ReportFilters } from '../../components/reports/ReportFilters';
import { ReportTable } from '../../components/reports/ReportTable';
import { ReportExportButtons } from '../../components/reports/ReportExportButtons';
import { useAttendanceReport } from '../../hooks/useReports';
import { format } from 'date-fns';

const columns = [
  { key: 'student', label: 'Student', render: (row) => row.student?.name || 'N/A' },
  { key: 'batch', label: 'Batch', render: (row) => row.student?.batch || 'N/A' },
  { key: 'attendance_date', label: 'Date', render: (row) => format(new Date(row.attendance_date), 'dd MMM yyyy') },
  { key: 'status', label: 'Status', render: (row) => <Badge variant={row.status === 'Present' ? 'default' : row.status === 'Late' ? 'outline' : 'destructive'}>{row.status}</Badge> },
];

export function AttendanceReport() {
  const [filters, setFilters] = useState({ limit: 20, offset: 0 });
  const { data, isLoading, refetch } = useAttendanceReport(filters);

  const handleApply = (newFilters) => {
    setFilters({ ...newFilters, offset: 0 });
  };

  const handleReset = (empty) => {
    setFilters({ ...empty, offset: 0 });
  };

  const handlePageChange = (newOffset) => {
    setFilters(prev => ({ ...prev, offset: newOffset }));
  };

  const total = data?.count || 0;
  const rows = data?.data || [];
  const currentOffset = filters.offset || 0;
  const limit = filters.limit || 20;
  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Attendance Report</h2>
          <p className="text-muted-foreground">Student attendance records and trends.</p>
        </div>
        <ReportExportButtons data={rows} filename="attendance-report" />
      </div>

      <ReportFilters onApply={handleApply} onReset={handleReset} initialFilters={filters} />

      <Card>
        <CardHeader>
          <CardTitle>Attendance Records ({total})</CardTitle>
        </CardHeader>
        <CardContent>
          <ReportTable columns={columns} data={rows} isLoading={isLoading} emptyMessage="No attendance records match the filters." />
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <Button variant="outline" size="sm" onClick={() => handlePageChange(Math.max(0, currentOffset - limit))} disabled={currentOffset === 0}>
                Previous
              </Button>
              <Button variant="outline" size="sm" onClick={() => handlePageChange(Math.min(total - limit, currentOffset + limit))} disabled={currentOffset + limit >= total}>
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}