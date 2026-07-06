import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Loader2, AlertCircle, RefreshCw, Download } from 'lucide-react';
import { useExams, useMarksByExam } from '../hooks/useExams';
import { toast } from 'sonner';

export function SubjectPerformanceReport() {
  const [selectedExam, setSelectedExam] = useState('');

  const { data: exams = [] } = useExams({ status: 'Completed' });
  const { data: marks = [], isLoading, isError, refetch } = useMarksByExam(selectedExam);

  const handleExport = () => {
    if (subjectStats.length === 0) {
      toast.error('No data to export.');
      return;
    }
    const headers = ['Subject', 'Average', 'Highest', 'Lowest', 'Pass %', 'Total Students'];
    const rows = subjectStats.map(s => [
      s.subject,
      s.average,
      s.highest,
      s.lowest,
      s.passPercentage,
      s.totalStudents,
    ]);
    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `subject-performance-${selectedExam}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported successfully!');
  };

  // Compute subject-wise stats from marks data
  const subjectStats = {};
  marks.forEach(mark => {
    const subjectName = mark.exam_subject?.subject?.subject_name || 'Unknown';
    const marksObtained = mark.marks_obtained || 0;
    const maxMarks = mark.exam_subject?.max_marks || 0;
    const passingMarks = mark.exam_subject?.passing_marks || 0;
    if (!subjectStats[subjectName]) {
      subjectStats[subjectName] = {
        subject: subjectName,
        totalMarks: 0,
        totalMax: 0,
        count: 0,
        highest: -Infinity,
        lowest: Infinity,
        passed: 0,
        totalStudents: 0,
      };
    }
    const stats = subjectStats[subjectName];
    stats.totalMarks += marksObtained;
    stats.totalMax += maxMarks;
    stats.count++;
    stats.totalStudents++;
    if (marksObtained > stats.highest) stats.highest = marksObtained;
    if (marksObtained < stats.lowest) stats.lowest = marksObtained;
    if (marksObtained >= passingMarks) stats.passed++;
  });

  const subjectStatsArray = Object.values(subjectStats).map(s => ({
    ...s,
    average: s.totalMax > 0 ? Math.round((s.totalMarks / s.totalMax) * 10000) / 100 : 0,
    passPercentage: s.totalStudents > 0 ? Math.round((s.passed / s.totalStudents) * 10000) / 100 : 0,
    highest: s.highest === -Infinity ? 0 : s.highest,
    lowest: s.lowest === Infinity ? 0 : s.lowest,
  }));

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
        <p className="text-red-600 font-medium">Failed to load data.</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Subject Performance Report</h1>
          <p className="text-muted-foreground">Analyze performance by subject.</p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={subjectStatsArray.length === 0} className="gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="space-y-2">
        <Label htmlFor="exam">Exam</Label>
        <Select value={selectedExam} onValueChange={setSelectedExam}>
          <SelectTrigger className="w-full sm:w-64">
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

      {selectedExam && subjectStatsArray.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Subject-wise Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead className="text-right">Average %</TableHead>
                    <TableHead className="text-right">Highest</TableHead>
                    <TableHead className="text-right">Lowest</TableHead>
                    <TableHead className="text-right">Pass %</TableHead>
                    <TableHead className="text-right">Students</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subjectStatsArray.map((s) => (
                    <TableRow key={s.subject}>
                      <TableCell className="font-medium">{s.subject}</TableCell>
                      <TableCell className="text-right">{s.average}%</TableCell>
                      <TableCell className="text-right">{s.highest}</TableCell>
                      <TableCell className="text-right">{s.lowest}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={s.passPercentage >= 80 ? 'default' : s.passPercentage >= 60 ? 'secondary' : 'destructive'}>
                          {s.passPercentage}%
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{s.totalStudents}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : selectedExam && subjectStatsArray.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>No marks data available for this exam.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>Select an exam to view subject performance.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}