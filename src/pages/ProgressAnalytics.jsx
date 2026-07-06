import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { Skeleton } from '../components/ui/skeleton';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useStudents } from '../hooks/useStudents';
import { useStudentProgress, useExams, usePassFailTrend } from '../hooks/useExams';

const COLORS = ['#4f46e5', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

export function ProgressAnalytics() {
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');
  const { data: students = [] } = useStudents();
  const { data: exams = [] } = useExams({ status: 'Completed' });

  const { data: progress = [], isLoading: progressLoading, isError: progressError } = useStudentProgress(selectedStudent);
  const { data: passFailTrend = [], isLoading: trendLoading, isError: trendError } = usePassFailTrend(selectedBatch, 12);

  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  // For grade distribution pie, we can compute from available exam data – not implemented here.
  // Instead we'll use a placeholder or skip.

  const isLoading = progressLoading || trendLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (progressError || trendError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load analytics.</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Progress Analytics</h1>
          <p className="text-muted-foreground">Student performance trends and class insights.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="student">Student</Label>
          <Select value={selectedStudent} onValueChange={setSelectedStudent}>
            <SelectTrigger>
              <SelectValue placeholder="Select student" />
            </SelectTrigger>
            <SelectContent>
              {students.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name} ({s.batch})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="batch">Batch (for trend)</Label>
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

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Student Progress (Exam-wise %)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {selectedStudent && progress.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={progress}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="exam_name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="percentage" stroke="#4f46e5" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : selectedStudent && progress.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No exam data for this student.
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                Select a student to view progress.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pass/Fail Trend (Batch)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {selectedBatch && passFailTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={passFailTrend}>
                  <XAxis dataKey="exam_name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="passed" fill="#22c55e" />
                  <Bar dataKey="failed" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            ) : selectedBatch && passFailTrend.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No exam data for this batch.
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                Select a batch to view trend.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Additional analytics could be added: grade distribution, subject performance etc. */}
    </div>
  );
}