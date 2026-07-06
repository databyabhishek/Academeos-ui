import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { Progress } from '../components/ui/progress';
import { Separator } from '../components/ui/separator';
import { Button } from '../components/ui/button';
import { useAuthStore } from '../store/authStore';
import { useEffectiveFlag } from '../hooks/useFeatureFlags';
import {
  useDashboardMetrics,
  useAttendanceTrend,
  useRecentActivity,
} from '../hooks/useDashboard';
import {
  useFeeDashboardMetrics,
  useCollectionTrend,
  useMonthlyCollectionTrend,
  usePaymentMethodBreakdown,
  useRecentPayments,
} from '../hooks/useFees';
import { useTeacherDashboardMetrics } from '../hooks/useStaff';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  AreaChart,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  UserCheck,
  AlertCircle,
  Calendar,
  Clock,
  Wallet,
  CreditCard,
  ArrowRight,
  Plus,
  FileText,
  UserCog,
  UserX,
  User,
} from 'lucide-react';

const COLORS = ['#4f46e5', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];
const PAYMENT_COLORS = ['#4f46e5', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];
const TEACHER_COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#3b82f6', '#10b981'];

export function Dashboard() {
  const profile = useAuthStore((state) => state.profile);
  const isAdmin = profile?.role === 'institute_admin' || profile?.role === 'teacher';
  const tenantId = profile?.tenant_id;

  // -------- Feature Flags --------
  const isStudentsEnabled = useEffectiveFlag('students');
  const isFeesEnabled = useEffectiveFlag('fees');
  const isStaffEnabled = useEffectiveFlag('staff');

  // -------- Existing Queries --------
  const { data: metrics, isLoading: metricsLoading, isError: metricsError } = useDashboardMetrics();
  const { data: trendData, isLoading: trendLoading, isError: trendError } = useAttendanceTrend(30);
  const { data: recentActivity, isLoading: recentLoading, isError: recentError } = useRecentActivity(5);

  // -------- Fee Queries --------
  const { data: feeMetrics, isLoading: feeMetricsLoading, isError: feeMetricsError } = useFeeDashboardMetrics();
  const { data: collectionTrend, isLoading: collectionTrendLoading, isError: collectionTrendError } = useCollectionTrend(30);
  const { data: monthlyCollection, isLoading: monthlyCollectionLoading, isError: monthlyCollectionError } = useMonthlyCollectionTrend(12);
  const { data: paymentMethods, isLoading: paymentMethodsLoading, isError: paymentMethodsError } = usePaymentMethodBreakdown();
  const { data: recentPayments, isLoading: recentPaymentsLoading, isError: recentPaymentsError } = useRecentPayments(10);

  // -------- Teacher Queries --------
  const { data: teacherMetrics, isLoading: teacherMetricsLoading, isError: teacherMetricsError } = useTeacherDashboardMetrics();

  // Prepare attendance donut data
  const attendanceDonutData = metrics ? [
    { name: 'Present', value: metrics.presentToday || 0 },
    { name: 'Absent', value: metrics.absentToday || 0 },
    { name: 'Leave', value: metrics.leaveToday || 0 },
    { name: 'Late', value: metrics.lateToday || 0 },
  ] : [];

  // Prepare payment method pie data
  const paymentMethodData = paymentMethods?.map(p => ({
    name: p.mode,
    value: p.amount,
  })) || [];

  // Prepare teacher trend data (last 30 days)
  const teacherTrendData = teacherMetrics?.trendData || [];

  // Prepare teacher designation data
  const designationData = teacherMetrics?.designationChartData || [];

  const isLoading = metricsLoading || trendLoading || recentLoading ||
                    feeMetricsLoading || collectionTrendLoading ||
                    monthlyCollectionLoading || paymentMethodsLoading || recentPaymentsLoading ||
                    teacherMetricsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-6 w-32" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-72 md:col-span-2" />
          <Skeleton className="h-72" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  // Error state
  if (metricsError || trendError || recentError || feeMetricsError || teacherMetricsError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load dashboard data.</p>
        <p className="text-sm text-muted-foreground">Please refresh the page or try again later.</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Refresh Page
        </Button>
      </div>
    );
  }

  // Empty state
  if (!metrics || (metrics.totalStudents === 0 && !feeMetrics && !teacherMetrics)) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <span className="text-sm text-muted-foreground">Welcome to AcademeOS!</span>
        </div>
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-4 text-muted" />
            <p className="text-lg font-medium">No data available</p>
            <p className="text-sm">Start by adding students, teachers, creating fee structures, and marking attendance.</p>
            {isAdmin && (
              <div className="mt-4 flex flex-wrap justify-center gap-4">
                <Link to="/students" className="text-primary hover:underline">Add Students</Link>
                <Link to="/teachers" className="text-primary hover:underline">Add Teachers</Link>
                <Link to="/fee-structures" className="text-primary hover:underline">Create Fee Structure</Link>
                <Link to="/attendance" className="text-primary hover:underline">Mark Attendance</Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Helper to format currency
  const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;

  // Helper to format date
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  };

  // Helper to format month
  const formatMonth = (monthStr) => {
    const [year, month] = monthStr.split('-');
    const d = new Date(year, month - 1, 1);
    return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  };

  // Merge recent activities: from students/attendance and teachers
  const combinedRecent = [];

  // Add student/attendance activities from existing recentActivity
  if (recentActivity) {
    recentActivity.recentStudents?.forEach(s => {
      combinedRecent.push({
        id: `student-${s.id}`,
        type: 'student',
        icon: <Users className="h-4 w-4 text-blue-500" />,
        title: `New student: ${s.name}`,
        subtitle: `Batch: ${s.batch}`,
        time: new Date(s.created_at).toLocaleString(),
        link: '/students',
      });
    });
    recentActivity.recentAttendance?.forEach(a => {
      combinedRecent.push({
        id: `attendance-${a.id}`,
        type: 'attendance',
        icon: <UserCheck className="h-4 w-4 text-green-500" />,
        title: `${a.student.name} marked ${a.status}`,
        subtitle: `Date: ${a.attendance_date}`,
        time: '',
        link: '/attendance',
      });
    });
  }

  // Add teacher activities from teacherMetrics
  if (teacherMetrics) {
    teacherMetrics.recentActivity?.teachers?.forEach(t => {
      combinedRecent.push({
        id: `teacher-${t.id}`,
        type: 'teacher',
        icon: <UserCog className="h-4 w-4 text-purple-500" />,
        title: `New teacher: ${t.full_name}`,
        subtitle: `Employee: ${t.employee_code}`,
        time: new Date(t.created_at).toLocaleString(),
        link: `/teachers/${t.id}`,
      });
    });
    teacherMetrics.recentActivity?.assignments?.forEach(a => {
      combinedRecent.push({
        id: `assignment-${a.id}`,
        type: 'assignment',
        icon: <FileText className="h-4 w-4 text-orange-500" />,
        title: `${a.teacher.full_name} assigned ${a.subject_id}`,
        subtitle: `Batch: ${a.batch_id}`,
        time: new Date(a.created_at).toLocaleString(),
        link: `/teachers/${a.teacher_id}`,
      });
    });
    teacherMetrics.recentActivity?.attendance?.forEach(a => {
      combinedRecent.push({
        id: `teacher-att-${a.id}`,
        type: 'teacher-attendance',
        icon: <UserCheck className="h-4 w-4 text-indigo-500" />,
        title: `${a.teacher.full_name} marked ${a.status}`,
        subtitle: `Date: ${a.attendance_date}`,
        time: '',
        link: '/teacher-attendance',
      });
    });
  }

  // Sort by time (newest first) – if time exists, parse; else use id
  combinedRecent.sort((a, b) => {
    if (a.time && b.time) {
      return new Date(b.time) - new Date(a.time);
    }
    return b.id.localeCompare(a.id);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's your institute overview.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-white dark:bg-slate-900 px-4 py-2 rounded-lg border shadow-sm">
          <span className="inline-block h-2 w-2 rounded-full bg-green-500"></span>
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* -------- Student Metrics (conditionally rendered) -------- */}
      {isStudentsEnabled && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <div className="rounded-full bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                <Users className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics?.totalStudents || 0}</div>
              <div className="flex items-center gap-1 text-xs text-green-600">
                <TrendingUp className="h-3 w-3" /> +{metrics?.newStudents || 0} new this month
              </div>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Present Today</CardTitle>
              <div className="rounded-full bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                <UserCheck className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{metrics?.presentToday || 0}</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                {metrics?.absentToday > 0 && <span>{metrics.absentToday} absent</span>}
                {metrics?.leaveToday > 0 && <span>• {metrics.leaveToday} leave</span>}
                {metrics?.lateToday > 0 && <span>• {metrics.lateToday} late</span>}
              </div>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Attendance %</CardTitle>
              <div className="rounded-full bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                <Calendar className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics?.attendancePercent || 0}%</div>
              <Progress value={metrics?.attendancePercent || 0} className="h-2 mt-2" />
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Today's Collection</CardTitle>
              <div className="rounded-full bg-rose-100 p-2 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">
                <Wallet className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(feeMetrics?.collection?.today || 0)}</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span>Month: {formatCurrency(feeMetrics?.collection?.month || 0)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* -------- Fee Metrics (conditionally rendered) -------- */}
      {isFeesEnabled && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Collection</CardTitle>
              <div className="rounded-full bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                <DollarSign className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-600">{formatCurrency(feeMetrics?.collection?.total || 0)}</div>
              <p className="text-xs text-muted-foreground">Lifetime collection</p>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Outstanding Balance</CardTitle>
              <div className="rounded-full bg-amber-100 p-2 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
                <AlertCircle className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{formatCurrency(feeMetrics?.outstanding?.total || 0)}</div>
              <p className="text-xs text-muted-foreground">{feeMetrics?.outstanding?.pendingStudents || 0} students have pending fees</p>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Overdue Amount</CardTitle>
              <div className="rounded-full bg-red-100 p-2 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                <AlertCircle className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{formatCurrency(feeMetrics?.outstanding?.overdueAmount || 0)}</div>
              <p className="text-xs text-muted-foreground">{feeMetrics?.outstanding?.overdueStudents || 0} students overdue</p>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Month Collection</CardTitle>
              <div className="rounded-full bg-purple-100 p-2 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
                <TrendingUp className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{formatCurrency(feeMetrics?.collection?.month || 0)}</div>
              <p className="text-xs text-muted-foreground">Last 30 days</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* -------- Teacher Metrics (conditionally rendered) -------- */}
      {isStaffEnabled && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
              <div className="rounded-full bg-violet-100 p-2 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400">
                <UserCog className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teacherMetrics?.metrics?.totalTeachers || 0}</div>
              <div className="flex items-center gap-1 text-xs text-green-600">
                <TrendingUp className="h-3 w-3" /> +{teacherMetrics?.metrics?.newTeachers || 0} new this month
              </div>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Present Today</CardTitle>
              <div className="rounded-full bg-green-100 p-2 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                <UserCheck className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{teacherMetrics?.metrics?.presentToday || 0}</div>
              <p className="text-xs text-muted-foreground">
                {teacherMetrics?.metrics?.absentToday > 0 && `${teacherMetrics.metrics.absentToday} absent`}
                {teacherMetrics?.metrics?.leaveToday > 0 && ` • ${teacherMetrics.metrics.leaveToday} leave`}
                {teacherMetrics?.metrics?.lateToday > 0 && ` • ${teacherMetrics.metrics.lateToday} late`}
              </p>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Absent Today</CardTitle>
              <div className="rounded-full bg-rose-100 p-2 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">
                <UserX className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-rose-600">{teacherMetrics?.metrics?.absentToday || 0}</div>
              <p className="text-xs text-muted-foreground">Need follow-up</p>
            </CardContent>
          </Card>

          <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent pointer-events-none"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">On Leave Today</CardTitle>
              <div className="rounded-full bg-yellow-100 p-2 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400">
                <Clock className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{teacherMetrics?.metrics?.leaveToday || 0}</div>
              <p className="text-xs text-muted-foreground">Approved leaves</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* -------- Charts Row (Collection, Payment Methods, Teacher Trend, Designation) -------- */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Collection Trend (Fee) – only if fees enabled */}
        {isFeesEnabled && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Collection Trend (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              {collectionTrend && collectionTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={collectionTrend}>
                    <defs>
                      <linearGradient id="colorCollection" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" tickFormatter={formatDate} />
                    <YAxis />
                    <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                    <Area type="monotone" dataKey="amount" stroke="#4f46e5" fillOpacity={1} fill="url(#colorCollection)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No collection data available
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Payment Methods Pie (Fee) – only if fees enabled */}
        {isFeesEnabled && (
          <Card>
            <CardHeader>
              <CardTitle>Payment Methods</CardTitle>
            </CardHeader>
            <CardContent className="h-72 flex items-center justify-center">
              {paymentMethodData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentMethodData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {paymentMethodData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-muted-foreground">
                  <p>No payment data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* -------- Teacher Charts (Trend + Designation) – only if staff enabled -------- */}
      {isStaffEnabled && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Teacher Attendance Trend (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              {teacherTrendData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={teacherTrendData}>
                    <defs>
                      <linearGradient id="colorTeacherTrend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" tickFormatter={formatDate} />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="present" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorTeacherTrend)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No teacher attendance data available
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Teacher Distribution by Designation</CardTitle>
            </CardHeader>
            <CardContent className="h-64 flex items-center justify-center">
              {designationData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={designationData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {designationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={TEACHER_COLORS[index % TEACHER_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-muted-foreground">
                  <p>No teacher designation data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* -------- Monthly Collection & Recent Payments (Fee) – only if fees enabled -------- */}
      {isFeesEnabled && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>📊 Monthly Collection (Last 12 Months)</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              {monthlyCollection && monthlyCollection.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyCollection}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" tickFormatter={formatMonth} />
                    <YAxis />
                    <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                    <Bar dataKey="amount" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No monthly data available
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>💰 Recent Payments</CardTitle>
              <Link to="/payment-history" className="text-sm text-primary hover:underline flex items-center gap-1">
                View All <ArrowRight className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-4 overflow-y-auto max-h-64">
              {recentPayments && recentPayments.length > 0 ? (
                recentPayments.slice(0, 8).map((payment, idx) => (
                  <div key={payment.id || idx} className="flex items-center justify-between text-sm border-b pb-3 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-primary/10 p-1.5">
                        <Users className="h-3 w-3 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{payment.student_fee?.student?.name || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground">
                          {payment.payment_mode} • {new Date(payment.payment_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-green-600">₹{payment.amount.toLocaleString()}</span>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-4">
                  No recent payments
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* -------- Recent Activity (always visible) -------- */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>🔄 Recent Activity</CardTitle>
            <Link to="/students" className="text-sm text-primary hover:underline flex items-center gap-1">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4 overflow-y-auto max-h-64">
            {combinedRecent.length > 0 ? (
              combinedRecent.slice(0, 10).map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm border-b pb-3 last:border-0">
                  <div className="rounded-full bg-muted p-1.5 mt-0.5">
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.subtitle}</p>
                    {item.time && <p className="text-xs text-muted-foreground">{item.time}</p>}
                  </div>
                  <Link to={item.link} className="text-xs text-primary hover:underline">View</Link>
                </div>
              ))
            ) : (
              <div className="text-center text-muted-foreground py-4">
                No recent activity.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* -------- Quick Actions (conditionally show buttons based on flags) -------- */}
      <Card>
        <CardHeader>
          <CardTitle>⚡ Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          {isStudentsEnabled && (
            <Link to="/students">
              <Button variant="default" className="gap-2">
                <Plus className="h-4 w-4" /> Add Student
              </Button>
            </Link>
          )}
          {isStaffEnabled && (
            <Link to="/teachers">
              <Button variant="outline" className="gap-2">
                <UserCog className="h-4 w-4" /> Add Teacher
              </Button>
            </Link>
          )}
          {isFeesEnabled && (
            <Link to="/fee-structures">
              <Button variant="outline" className="gap-2">
                <FileText className="h-4 w-4" /> Fee Structure
              </Button>
            </Link>
          )}
          {isStudentsEnabled && (
            <Link to="/attendance">
              <Button variant="outline" className="gap-2">
                <Calendar className="h-4 w-4" /> Mark Attendance
              </Button>
            </Link>
          )}
          {isStaffEnabled && (
            <Link to="/teacher-attendance">
              <Button variant="outline" className="gap-2">
                <UserCheck className="h-4 w-4" /> Teacher Attendance
              </Button>
            </Link>
          )}
          {isFeesEnabled && (
            <Link to="/pending-fees">
              <Button variant="outline" className="gap-2">
                <AlertCircle className="h-4 w-4" /> View Reports
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>
    </div>
  );
}