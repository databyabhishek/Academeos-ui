import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Loader2, AlertCircle, RefreshCw, Eye, Download } from 'lucide-react';
import { useExams, useBatchResults, useTopPerformers } from '../hooks/useExams';
import { useStudents } from '../hooks/useStudents';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export function StudentResults() {
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');

  const { data: exams = [] } = useExams({ status: 'Completed' });
  const { data: students = [] } = useStudents();
  const { data: results = [], isLoading: resultsLoading, isError: resultsError, refetch } = useBatchResults(selectedBatch, selectedExam);
  const { data: topPerformers = [], isLoading: topLoading } = useTopPerformers(selectedExam, 5);

  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  const isLoading = resultsLoading || topLoading;

  const handleExport = () => {
    if (results.length === 0) {
      toast.error('No data to export.');
      return;
    }
    const headers = ['Rank', 'Student', 'Total Marks', 'Max Marks', 'Percentage', 'Grade', 'Pass/Fail'];
    const rows = results.map((r, index) => [
      index + 1,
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
    link.download = `results-${selectedExam}.csv`;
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

  if (resultsError) {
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
          <h1 className="text-3xl font-bold tracking-tight">Student Results</h1>
          <p className="text-muted-foreground">View and manage student examination results.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport} disabled={results.length === 0} className="gap-2">
            <Download className="h-4 w-4" /> Export CSV
          </Button>
          <Link to="/report-card">
            <Button variant="outline" className="gap-2">
              <Eye className="h-4 w-4" /> View Report Card
            </Button>
          </Link>
        </div>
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

      {/* Top Performers */}
      {selectedExam && topPerformers.length > 0 && (
        <Card className="border-yellow-200">
          <CardHeader>
            <CardTitle>🏆 Top Performers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-5">
              {topPerformers.slice(0, 5).map((performer, index) => (
                <div key={index} className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-500">#{index + 1}</div>
                  <div className="text-sm font-medium">{performer.student_id}</div>
                  <div className="text-xs text-muted-foreground">{performer.percentage}%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Table */}
      {selectedExam && selectedBatch && results.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Results Summary</CardTitle>
            <p className="text-sm text-muted-foreground">{results.length} students</p>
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
                    <TableHead className="text-right">Percentage</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((result, index) => (
                    <TableRow key={result.student_id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-medium">{result.student_name}</TableCell>
                      <TableCell className="text-right">{result.total_marks}</TableCell>
                      <TableCell className="text-right">{result.total_max_marks}</TableCell>
                      <TableCell className="text-right font-bold">{result.overall_percentage}%</TableCell>
                      <TableCell>
                        <Badge variant="default">{result.overall_grade}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={result.passed ? 'default' : 'destructive'}>
                          {result.passed ? 'Pass' : 'Fail'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Link to={`/report-card/${result.student_id}/${selectedExam}`}>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : selectedExam && selectedBatch && results.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>No results available for this exam and batch.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>Select an exam and a batch to view results.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}