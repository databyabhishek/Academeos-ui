import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Separator } from '../components/ui/separator';
import { Loader2, AlertCircle, RefreshCw, Printer } from 'lucide-react';
import { useStudentResult, useStudent } from '../hooks/useExams';
import { useStudents } from '../hooks/useStudents';
import { useAuthStore } from '../store/authStore';

export function ReportCard() {
  const { studentId, examId } = useParams();
  const { data: result, isLoading: resultLoading, isError: resultError, refetch } = useStudentResult(studentId, examId);
  const { data: students = [] } = useStudents();
  const student = students.find(s => s.id === studentId);

  if (resultLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (resultError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load report card.</p>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  if (!result || !student) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No data found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-end gap-2">
        <Button variant="outline" className="gap-2">
          <Printer className="h-4 w-4" /> Print
        </Button>
      </div>

      <Card className="border-2 shadow-lg">
        <CardHeader className="text-center border-b">
          <div className="flex justify-between items-center">
            <div className="text-left">
              <h1 className="text-3xl font-bold">AcademeOS</h1>
              <p className="text-sm text-muted-foreground">Report Card</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{result.exam_name}</p>
              <p className="text-sm text-muted-foreground">{result.exam_type}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          {/* Student Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Student Name</p>
              <p className="font-semibold text-lg">{student.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Batch</p>
              <p className="font-semibold">{student.batch}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Admission No.</p>
              <p className="font-semibold">{student.id.slice(0, 8)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Academic Session</p>
              <p className="font-semibold">{result.exam_id}</p>
            </div>
          </div>

          <Separator />

          {/* Subject-wise Marks */}
          <div>
            <h3 className="font-semibold mb-4">Subject-wise Marks</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead className="text-right">Marks Obtained</TableHead>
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

          <Separator />

          {/* Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
            <div className="p-4 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground">Total Marks</p>
              <p className="text-2xl font-bold">{result.total_marks}</p>
            </div>
            <div className="p-4 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground">Max Marks</p>
              <p className="text-2xl font-bold">{result.total_max_marks}</p>
            </div>
            <div className="p-4 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground">Percentage</p>
              <p className="text-2xl font-bold text-primary">{result.overall_percentage}%</p>
            </div>
            <div className="p-4 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground">Grade</p>
              <p className="text-2xl font-bold">{result.overall_grade}</p>
            </div>
          </div>

          {/* Pass/Fail Status */}
          <div className="text-center">
            <Badge variant={result.passed ? 'default' : 'destructive'} className="text-lg px-6 py-2">
              {result.passed ? '✅ PASSED' : '❌ FAILED'}
            </Badge>
            <p className="text-sm text-muted-foreground mt-2">
              Subjects Passed: {result.subjects_passed} | Failed: {result.subjects_failed}
            </p>
          </div>

          {/* Signature */}
          <div className="flex justify-between border-t pt-4 mt-4">
            <div>
              <p className="text-sm text-muted-foreground">Student Signature</p>
              <div className="h-8 border-b border-black w-32 mt-2"></div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Principal Signature</p>
              <div className="h-8 border-b border-black w-32 mt-2"></div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <div className="h-8 border-b border-black w-32 mt-2"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}