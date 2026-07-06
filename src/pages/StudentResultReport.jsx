import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Search, Loader2, AlertCircle, RefreshCw, Download, Eye } from 'lucide-react';
import { useExams, useStudentResult, useStudent } from '../hooks/useExams';
import { useStudents } from '../hooks/useStudents';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

export function StudentResultReport() {
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: exams = [] } = useExams({ status: 'Completed' });
  const { data: students = [] } = useStudents();
  const { data: result, isLoading, isError, refetch } = useStudentResult(selectedStudent, selectedExam);

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.id.includes(searchTerm)
  );

  const handleExport = () => {
    if (!result) return;
    const subjectRows = result.subjectResults.map(sub => ({
      subject: sub.subject,
      marks: sub.marks_obtained,
      max: sub.max_marks,
      percentage: sub.percentage,
      grade: sub.grade,
      status: sub.passed ? 'Pass' : 'Fail',
    }));
    const headers = ['Subject', 'Marks Obtained', 'Max Marks', 'Percentage', 'Grade', 'Status'];
    const rows = subjectRows.map(r => [r.subject, r.marks, r.max, r.percentage, r.grade, r.status]);
    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `student-result-${selectedStudent}.csv`;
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
        <p className="text-red-600 font-medium">Failed to load result.</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Student Result Report</h1>
          <p className="text-muted-foreground">View detailed results for individual students.</p>
        </div>
        {result && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExport} className="gap-2">
              <Download className="h-4 w-4" /> Export CSV
            </Button>
            <Link to={`/report-card/${selectedStudent}/${selectedExam}`}>
              <Button variant="outline" className="gap-2">
                <Eye className="h-4 w-4" /> View Report Card
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
          <Label htmlFor="student">Student</Label>
          <Select value={selectedStudent} onValueChange={setSelectedStudent}>
            <SelectTrigger>
              <SelectValue placeholder="Select student" />
            </SelectTrigger>
            <SelectContent>
              {filteredStudents.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name} ({s.batch})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="search">Search Student</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Type to search..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Result Display */}
      {result ? (
        <Card>
          <CardHeader>
            <CardTitle>
              {result.student_name || result.student_id} - {result.exam_name}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Total: {result.total_marks} / {result.total_max_marks} | Percentage: {result.overall_percentage}% | Grade: {result.overall_grade} | {result.passed ? '✅ Passed' : '❌ Failed'}
            </p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead className="text-right">Marks</TableHead>
                    <TableHead className="text-right">Max Marks</TableHead>
                    <TableHead className="text-right">Passing Marks</TableHead>
                    <TableHead className="text-right">Percentage</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.subjectResults.map((sub, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">{sub.subject}</TableCell>
                      <TableCell className="text-right">{sub.marks_obtained}</TableCell>
                      <TableCell className="text-right">{sub.max_marks}</TableCell>
                      <TableCell className="text-right">{sub.passing_marks}</TableCell>
                      <TableCell className="text-right">{sub.percentage}%</TableCell>
                      <TableCell>
                        <Badge variant="default">{sub.grade}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={sub.passed ? 'default' : 'destructive'}>
                          {sub.passed ? 'Pass' : 'Fail'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>Select a student and an exam to view results.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}