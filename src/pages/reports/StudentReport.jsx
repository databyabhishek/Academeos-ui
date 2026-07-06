import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { ReportFilters } from '../../components/reports/ReportFilters';
import { ReportTable } from '../../components/reports/ReportTable';
import { ReportExportButtons } from '../../components/reports/ReportExportButtons';
import { useStudentReport } from '../../hooks/useReports';
import { useAuthStore } from '../../store/authStore';
import { format } from 'date-fns';

const columns = [
  { key: 'name', label: 'Name', className: 'font-medium' },
  { key: 'admission_no', label: 'Admission No' },
  { key: 'batch', label: 'Batch' },
  { key: 'fee_status', label: 'Fee Status', render: (row) => <Badge variant={row.fee_status === 'Paid' ? 'default' : 'secondary'}>{row.fee_status}</Badge> },
  { key: 'attendance', label: 'Attendance %', render: (row) => `${row.attendance || 0}%` },
  { key: 'guardian_phone', label: 'Guardian Phone' },
  { key: 'created_at', label: 'Joined', render: (row) => format(new Date(row.created_at), 'dd MMM yyyy') },
];

export function StudentReport() {
  const profile = useAuthStore((state) => state.profile);
  const [filters, setFilters] = useState({ limit: 20, offset: 0 });
  const { data, isLoading, isError, refetch } = useStudentReport(filters);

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
          <h2 className="text-2xl font-bold tracking-tight">Student Report</h2>
          <p className="text-muted-foreground">Detailed student information and status.</p>
        </div>
        <ReportExportButtons data={rows} filename="students-report" />
      </div>

      <ReportFilters onApply={handleApply} onReset={handleReset} initialFilters={filters} />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Students ({total})</CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Page {Math.floor(currentOffset / limit) + 1} of {totalPages}</span>
          </div>
        </CardHeader>
        <CardContent>
          <ReportTable columns={columns} data={rows} isLoading={isLoading} emptyMessage="No students match the filters." />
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