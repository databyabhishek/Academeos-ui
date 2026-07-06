import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Loader2, AlertCircle, RefreshCw, Download } from 'lucide-react';
import { useExams, useBatchResults } from '../hooks/useExams';
import { useStudents } from '../hooks/useStudents';
import { toast } from 'sonner';

export function ClassResultReport() {
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');

  const { data: exams = [] } = useExams({ status: 'Completed' });
  const { data: students = [] } = useStudents();
  const { data: results = [], isLoading, isError, refetch } = useBatchResults(selectedBatch, selectedExam);

  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  const handleExport = () => {
    if (results.length === 0) {
      toast.error('No data to export.');
      return;
    }
    const headers = ['Rank', 'Student', 'Total', 'Max', 'Percentage', 'Grade', 'Pass/Fail'];
    const rows = results.map((r, idx) => [
      idx + 1,
      r.student_name,
      r.total_marks,
      r.total_max_marks,
      r.overall_percentage,
      r.overall_grade,
      r.passed ? 'Pass' : 'Fail',
    ]);
    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `class-results-${selectedExam}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported successfully!');
  };

  // Compute class stats
  const totalStudents = results.length;
  const passedStudents = results.filter(r => r.passed).length;
  const failedStudents = totalStudents - passedStudents;
  const passPercentage = totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 10000) / 100 : 0;
  const avgPercentage = totalStudents > 0 ? Math.round(results.reduce((sum, r) => sum + r.overall_percentage, 0) / totalStudents * 100) / 100 : 0;
  const highest = results.length > 0 ? Math.max(...results.map(r => r.overall_percentage)) : 0;
  const lowest = results.length > 0 ? Math.min(...results.map(r => r.overall_percentage)) : 0;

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
        <p className="text-red-600 font-medium">Failed to load results.</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Class Result Report</h1>
          <p className="text-muted-foreground">View aggregate results for a batch.</p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={results.length === 0} className="gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="exam">Exam</Label>
          <Select value={selectedExam} onValueChange={setSelectedExam}>
            <SelectTrigger>
              <SelectValue placeholder="Select exam" />
            </SelectTrigger>
            <SelectContent>
              {exams.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.exam_name} ({e.academic_session})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="batch">Batch</Label>
          <Select value={selectedBatch} onValueChange={setSelectedBatch}>
            <SelectTrigger>
              <SelectValue placeholder="Select batch" />
            </SelectTrigger>
            <SelectContent>
              {batches.map((b) => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedExam && selectedBatch && results.length > 0 && (
        <>
          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Students</CardTitle></CardHeader>
              <CardContent><div className="text-2xl font-bold">{totalStudents}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Pass %</CardTitle></CardHeader>
              <CardContent><div className="text-2xl font-bold text-green-600">{passPercentage}%</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Avg %</CardTitle></CardHeader>
              <CardContent><div className="text-2xl font-bold">{avgPercentage}%</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Highest</CardTitle></CardHeader>
              <CardContent><div className="text-2xl font-bold text-blue-600">{highest}%</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-sm">Lowest</CardTitle></CardHeader>
              <CardContent><div className="text-2xl font-bold text-red-600">{lowest}%</div></CardContent>
            </Card>
          </div>

          {/* Rank List */}
          <Card>
            <CardHeader>
              <CardTitle>Rank List</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Rank</TableHead>
                      <TableHead>Student</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="text-right">Max</TableHead>
                      <TableHead className="text-right">%</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((r, idx) => (
                      <TableRow key={r.student_id}>
                        <TableCell>{idx + 1}</TableCell>
                        <TableCell className="font-medium">{r.student_name}</TableCell>
                        <TableCell className="text-right">{r.total_marks}</TableCell>
                        <TableCell className="text-right">{r.total_max_marks}</TableCell>
                        <TableCell className="text-right font-bold">{r.overall_percentage}%</TableCell>
                        <TableCell>
                          <Badge variant="default">{r.overall_grade}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={r.passed ? 'default' : 'destructive'}>
                            {r.passed ? 'Pass' : 'Fail'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {selectedExam && selectedBatch && results.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>No results available for this exam and batch.</p>
          </CardContent>
        </Card>
      )}

      {(!selectedExam || !selectedBatch) && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>Select an exam and a batch to view results.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}