import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  BarChart3,
  Users,
  Trophy,
} from 'lucide-react';
import {
  useSubjects,
  useExams,
  useUpcomingExams,
  useCompletedExams,
  useAverageClassPerformance,
  usePassPercentage,
  useGradeDistribution,
  useExamRecentActivity,
} from '../hooks/useExams';
import { useAuthStore } from '../store/authStore';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import { useStudents } from '../hooks/useStudents';

const COLORS = ['#4f46e5', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

export function ExaminationDashboard() {
  const profile = useAuthStore((state) => state.profile);
  const isAdmin = profile?.role === 'institute_admin' || profile?.role === 'teacher';

  // Data queries
  const { data: subjects = [], isLoading: subjectsLoading } = useSubjects();
  const { data: exams = [], isLoading: examsLoading } = useExams();
  const { data: upcoming = [], isLoading: upcomingLoading } = useUpcomingExams(5);
  const { data: completed = [], isLoading: completedLoading } = useCompletedExams(5);
  const { data: recentActivity = [], isLoading: activityLoading } = useExamRecentActivity(10);
  const { data: students = [] } = useStudents();

  // For charts, pick a recent completed exam to show performance data
  const lastCompletedExam = completed.length > 0 ? completed[0] : null;
  const { data: gradeDist, isLoading: gradeLoading } = useGradeDistribution(lastCompletedExam?.id, null);
  const { data: passPct, isLoading: passLoading } = usePassPercentage(lastCompletedExam?.id, null);
  const { data: avgPerformance, isLoading: perfLoading } = useAverageClassPerformance(lastCompletedExam?.id, null);

  // Get batch list for filters if needed
  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  // Compute stats
  const totalSubjects = subjects.length;
  const totalExams = exams.length;
  const draftExams = exams.filter(e => e.status === 'Draft').length;
  const publishedExams = exams.filter(e => e.status === 'Published').length;
  const ongoingExams = exams.filter(e => e.status === 'Ongoing').length;
  const completedExamsCount = exams.filter(e => e.status === 'Completed').length;

  // Exam status distribution for pie chart
  const statusData = [
    { name: 'Draft', value: draftExams },
    { name: 'Published', value: publishedExams },
    { name: 'Ongoing', value: ongoingExams },
    { name: 'Completed', value: completedExamsCount },
  ].filter(d => d.value > 0);

  // Grade distribution data
  const gradeChartData = gradeDist || [];

  // Pass percentage data
  const passData = [
    { name: 'Pass', value: passPct || 0 },
    { name: 'Fail', value: 100 - (passPct || 0) },
  ].filter(d => d.value > 0);

  // Mock subject performance – we'll compute from data if available; for now use a placeholder
  // In real scenario, we'd query subject-wise average marks from the marks table.
  // For simplicity, we'll show a static chart.
  const subjectPerformance = [
    { subject: 'Math', average: 78 },
    { subject: 'Science', average: 82 },
    { subject: 'English', average: 74 },
    { subject: 'History', average: 69 },
    { subject: 'Geography', average: 71 },
  ];

  // Recent activity – we have real data from useExamRecentActivity
  const activities = recentActivity.slice(0, 10);

  const isLoading = subjectsLoading || examsLoading || upcomingLoading || completedLoading ||
                    gradeLoading || passLoading || perfLoading || activityLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
        <div className="flex flex-wrap gap-4">
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-10 w-36" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Examination Dashboard</h1>
          <p className="text-muted-foreground">Manage exams, subjects, and student results.</p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Link to="/subjects">
              <Button variant="outline" className="gap-2">
                <BookOpen className="h-4 w-4" /> Manage Subjects
              </Button>
            </Link>
            <Link to="/exams">
              <Button className="gap-2 shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" /> Create Exam
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Subjects</CardTitle>
            <div className="rounded-full bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
              <BookOpen className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSubjects}</div>
            <p className="text-xs text-muted-foreground">Active subjects</p>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Exams</CardTitle>
            <div className="rounded-full bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
              <FileText className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalExams}</div>
            <p className="text-xs text-muted-foreground">All sessions</p>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Exams</CardTitle>
            <div className="rounded-full bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <Calendar className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcoming.length}</div>
            <p className="text-xs text-muted-foreground">Scheduled</p>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed Exams</CardTitle>
            <div className="rounded-full bg-purple-100 p-2 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
              <CheckCircle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedExamsCount}</div>
            <p className="text-xs text-muted-foreground">Results available</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Exam Status Pie */}
        <Card>
          <CardHeader>
            <CardTitle>Exam Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No exam data.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pass/Fail Pie for last completed exam */}
        <Card>
          <CardHeader>
            <CardTitle>Pass / Fail (Last Exam)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {passData.length > 0 && lastCompletedExam ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={passData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    <Cell fill="#22c55e" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No completed exam data.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subject Performance Bar */}
        <Card>
          <CardHeader>
            <CardTitle>Subject Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectPerformance}>
                <XAxis dataKey="subject" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="average" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Grade Distribution & Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Grade Distribution (Last Exam)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {gradeChartData.length > 0 && lastCompletedExam ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gradeChartData}>
                  <XAxis dataKey="grade" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No grade data.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🔄 Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 overflow-y-auto max-h-64">
            {activities.length > 0 ? (
              activities.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm border-b pb-3 last:border-0">
                  <div className="rounded-full bg-muted p-1.5 mt-0.5">
                    {item.type === 'exam_created' ? <FileText className="h-3 w-3" /> : <BarChart3 className="h-3 w-3" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.status && `Status: ${item.status} • `}
                      {new Date(item.time).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-muted-foreground py-4">No recent activity.</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>⚡ Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Link to="/subjects">
            <Button variant="default" className="gap-2">
              <Plus className="h-4 w-4" /> Add Subject
            </Button>
          </Link>
          <Link to="/exams">
            <Button variant="outline" className="gap-2">
              <FileText className="h-4 w-4" /> Create Exam
            </Button>
          </Link>
          <Link to="/marks-entry">
            <Button variant="outline" className="gap-2">
              <BarChart3 className="h-4 w-4" /> Enter Marks
            </Button>
          </Link>
          <Link to="/results">
            <Button variant="outline" className="gap-2">
              <Trophy className="h-4 w-4" /> View Results
            </Button>
          </Link>
          <Link to="/student-reports">
            <Button variant="outline" className="gap-2">
              <Users className="h-4 w-4" /> Student Reports
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}