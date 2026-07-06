import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Progress } from '../components/ui/progress';
import { Separator } from '../components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Bell,
  User,
  Settings,
  LogOut,
  Calendar,
  DollarSign,
  BookOpen,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Download,
  Eye,
  FileText,
  Users,
  GraduationCap,
  Home,
  BarChart3,
  PieChart,
  ChevronDown,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import {
  useChildren,
  useChildAttendance,
  useAttendanceSummary,
  useFeeStatus,
  usePendingFees,
  useFeeHistory,
  useExamResults,
  useHomework,
  useAnnouncements,
  useNotifications,
  useParentProfile,
} from '../hooks/useParentPortal';
import { useAuthStore } from '../store/authStore';
import { useStudents } from '../hooks/useStudents';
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
  PieChart as RePieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { toast } from 'sonner';

const COLORS = ['#4f46e5', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

export function ParentDashboard() {
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [selectedTab, setSelectedTab] = useState('overview');

  const profile = useAuthStore((state) => state.profile);
  const user = useAuthStore((state) => state.user);

  const { data: children = [], isLoading: childrenLoading } = useChildren();
  const { data: parentProfile, isLoading: profileLoading } = useParentProfile();

  // Auto-select first child
  useEffect(() => {
    if (children.length > 0 && !selectedChildId) {
      setSelectedChildId(children[0].id);
    }
  }, [children, selectedChildId]);

  const selectedChild = children.find(c => c.id === selectedChildId);

  // Queries for selected child
  const { data: attendance = [], isLoading: attendanceLoading } = useChildAttendance(selectedChildId);
  const { data: attendanceSummary, isLoading: summaryLoading } = useAttendanceSummary(
    selectedChildId,
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    new Date().toISOString().split('T')[0]
  );
  const { data: feeStatus = [], isLoading: feeLoading } = useFeeStatus(selectedChildId);
  const { data: pendingFees = [], isLoading: pendingLoading } = usePendingFees(selectedChildId);
  const { data: feeHistory = [], isLoading: historyLoading } = useFeeHistory(selectedChildId);
  const { data: examResults = [], isLoading: examLoading } = useExamResults(selectedChildId);
  const { data: homework = [], isLoading: homeworkLoading } = useHomework(selectedChildId);
  const { data: announcements = [], isLoading: announcementsLoading } = useAnnouncements();
  const { data: notifications = [], isLoading: notificationsLoading } = useNotifications();

  // Compute fee totals
  const totalFee = feeStatus.reduce((sum, f) => sum + f.total_amount, 0);
  const totalPaid = feeStatus.reduce((sum, f) => sum + f.amount_paid, 0);
  const totalPending = feeStatus.reduce((sum, f) => sum + f.balance_amount, 0);

  // Last payment
  const lastPayment = feeHistory.length > 0 ? feeHistory[0] : null;

  // Attendance chart data (last 30 days)
  const attendanceChartData = attendance.map(a => ({
    date: a.attendance_date,
    status: a.status,
  }));

  // Homework status counts
  const homeworkPending = homework.filter(h => h.is_submitted === false).length;
  const homeworkCompleted = homework.filter(h => h.is_submitted === true).length;

  // Unread notifications count (stub – we'll just use announcements count)
  const unreadNotifications = notifications.filter(n => !n.is_read).length || 0;

  const isLoading = childrenLoading || profileLoading || attendanceLoading || summaryLoading ||
                    feeLoading || pendingLoading || historyLoading || examLoading ||
                    homeworkLoading || announcementsLoading || notificationsLoading;

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  // No children state
  if (children.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <Users className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-2xl font-bold">No Children Linked</h2>
        <p className="text-muted-foreground">
          You don't have any children linked to your account. Please contact the institute.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card p-4 rounded-lg border shadow-sm">
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={parentProfile?.avatar_url} alt={parentProfile?.full_name} />
            <AvatarFallback>{parentProfile?.full_name?.charAt(0) || 'P'}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-xl font-bold">Welcome, {parentProfile?.full_name || 'Parent'}!</h1>
            <p className="text-sm text-muted-foreground">
              {children.length} child{children.length > 1 ? 'ren' : ''} enrolled
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Child Selector */}
          {children.length > 1 && (
            <Select value={selectedChildId || ''} onValueChange={setSelectedChildId}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select child" />
              </SelectTrigger>
              <SelectContent>
                {children.map((child) => (
                  <SelectItem key={child.id} value={child.id}>
                    {child.name} ({child.batch})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground text-sm">
                  No notifications
                </div>
              ) : (
                notifications.slice(0, 10).map((n, idx) => (
                  <DropdownMenuItem key={idx} className="flex flex-col items-start gap-1 p-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                      <span className="font-medium text-sm">{n.title || 'Announcement'}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(n.published_at || n.created_at).toLocaleDateString()}
                    </span>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Settings */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Settings className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Settings</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" /> Profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Bell className="mr-2 h-4 w-4" /> Notification Preferences
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600">
                <LogOut className="mr-2 h-4 w-4" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Child Overview Card */}
      {selectedChild && (
        <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-2xl">{selectedChild.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-2xl font-bold">{selectedChild.name}</h2>
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                    <span>Admission: {selectedChild.admission_no || 'N/A'}</span>
                    <span>•</span>
                    <span>Batch: {selectedChild.batch}</span>
                    <span>•</span>
                    <Badge variant={selectedChild.fee_status === 'Paid' ? 'default' : 'secondary'}>
                      {selectedChild.fee_status || 'Active'}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="gap-1">
                  <Eye className="h-4 w-4" /> View Profile
                </Button>
                <Button variant="outline" size="sm" className="gap-1">
                  <Download className="h-4 w-4" /> ID Card
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Attendance</CardTitle>
            <div className="rounded-full bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
              <Calendar className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceSummary?.percentage || 0}%</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>{attendanceSummary?.present || 0} Present</span>
              <span>•</span>
              <span>{attendanceSummary?.absent || 0} Absent</span>
            </div>
            <Progress value={attendanceSummary?.percentage || 0} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Fees</CardTitle>
            <div className="rounded-full bg-amber-100 p-2 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
              <DollarSign className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">₹{totalPending.toLocaleString()}</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>Total: ₹{totalFee.toLocaleString()}</span>
              <span>•</span>
              <span>Paid: ₹{totalPaid.toLocaleString()}</span>
            </div>
            <div className="mt-2 h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${totalFee > 0 ? (totalPaid / totalFee) * 100 : 0}%` }} />
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Exams</CardTitle>
            <div className="rounded-full bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <GraduationCap className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{examResults.length > 0 ? 1 : 0}</div>
            <p className="text-xs text-muted-foreground">
              {examResults.length > 0 ? `Next: ${examResults[0]?.exam_name || 'N/A'}` : 'No upcoming exams'}
            </p>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Homework</CardTitle>
            <div className="rounded-full bg-rose-100 p-2 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">
              <BookOpen className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{homeworkPending}</div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>Pending: {homeworkPending}</span>
              <span>•</span>
              <span className="text-green-600">Completed: {homeworkCompleted}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="fees">Fees</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Attendance Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Attendance Trend (Last 30 Days)</CardTitle>
              </CardHeader>
              <CardContent className="h-64">
                {attendanceChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={attendanceChartData.slice(-30)}>
                      <XAxis dataKey="date" tickFormatter={(date) => new Date(date).getDate().toString()} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="status" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    No attendance data available.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Fee Status */}
            <Card>
              <CardHeader>
                <CardTitle>Fee Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Fees</span>
                    <span className="font-medium">₹{totalFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Paid</span>
                    <span className="font-medium text-green-600">₹{totalPaid.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-muted-foreground">Pending</span>
                    <span className="text-amber-600">₹{totalPending.toLocaleString()}</span>
                  </div>
                </div>
                {lastPayment && (
                  <div className="p-3 bg-muted/30 rounded-lg">
                    <p className="text-xs text-muted-foreground">Last Payment</p>
                    <p className="text-sm font-medium">₹{lastPayment.amount.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(lastPayment.payment_date).toLocaleDateString()} • {lastPayment.payment_mode}
                    </p>
                  </div>
                )}
                <Button variant="outline" size="sm" className="w-full gap-2">
                  <Download className="h-4 w-4" /> View Fee Receipt
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Homework & Announcements */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Homework</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {homework.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No homework assigned.</p>
                ) : (
                  homework.slice(0, 5).map((h, idx) => (
                    <div key={idx} className="flex items-start justify-between border-b pb-2 last:border-0">
                      <div>
                        <p className="font-medium text-sm">{h.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {h.subject?.subject_name} • Due: {new Date(h.due_date).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge variant={h.is_submitted ? 'default' : 'secondary'}>
                        {h.is_submitted ? 'Submitted' : 'Pending'}
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>📢 Announcements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 max-h-64 overflow-y-auto">
                {announcements.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No announcements.</p>
                ) : (
                  announcements.slice(0, 5).map((a, idx) => (
                    <div key={idx} className="border-b pb-2 last:border-0">
                      <p className="font-medium text-sm">{a.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">{a.content}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(a.published_at || a.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Present</p>
                  <p className="text-2xl font-bold text-green-600">{attendanceSummary?.present || 0}</p>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Absent</p>
                  <p className="text-2xl font-bold text-red-600">{attendanceSummary?.absent || 0}</p>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Leave</p>
                  <p className="text-2xl font-bold text-yellow-600">{attendanceSummary?.leave || 0}</p>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Late</p>
                  <p className="text-2xl font-bold text-blue-600">{attendanceSummary?.late || 0}</p>
                </div>
              </div>
              <div className="table-responsive overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Date</th>
                      <th className="text-left py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.slice(0, 20).map((a, idx) => (
                      <tr key={idx} className="border-b last:border-0">
                        <td className="py-2">{new Date(a.attendance_date).toLocaleDateString()}</td>
                        <td className="py-2">
                          <Badge variant={a.status === 'Present' ? 'default' : a.status === 'Absent' ? 'destructive' : 'secondary'}>
                            {a.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fees Tab */}
        <TabsContent value="fees">
          <Card>
            <CardHeader>
              <CardTitle>Fee Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-2xl font-bold">₹{totalFee.toLocaleString()}</p>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Paid</p>
                  <p className="text-2xl font-bold text-green-600">₹{totalPaid.toLocaleString()}</p>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold text-amber-600">₹{totalPending.toLocaleString()}</p>
                </div>
              </div>
              <div className="table-responsive overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Fee Name</th>
                      <th className="text-right py-2">Total</th>
                      <th className="text-right py-2">Paid</th>
                      <th className="text-right py-2">Balance</th>
                      <th className="text-center py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeStatus.map((fee) => (
                      <tr key={fee.id} className="border-b last:border-0">
                        <td className="py-2">{fee.fee_structure?.fee_name || 'N/A'}</td>
                        <td className="text-right">₹{fee.total_amount.toLocaleString()}</td>
                        <td className="text-right">₹{fee.amount_paid.toLocaleString()}</td>
                        <td className="text-right font-bold">₹{fee.balance_amount.toLocaleString()}</td>
                        <td className="text-center">
                          <Badge variant={fee.payment_status === 'Paid' ? 'default' : fee.payment_status === 'Partial' ? 'secondary' : 'destructive'}>
                            {fee.payment_status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Results Tab */}
        <TabsContent value="results">
          <Card>
            <CardHeader>
              <CardTitle>Exam Results</CardTitle>
            </CardHeader>
            <CardContent>
              {examResults.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No exam results available.
                </div>
              ) : (
                <div className="space-y-6">
                  {examResults.map((exam, idx) => (
                    <div key={idx} className="border-b pb-4 last:border-0">
                      <h3 className="font-bold text-lg">{exam.exam_name}</h3>
                      <p className="text-sm text-muted-foreground">{exam.exam_type} • {exam.academic_session}</p>
                      <div className="grid gap-4 sm:grid-cols-3 mt-2">
                        <div className="text-center p-2 bg-muted/30 rounded">
                          <p className="text-xs text-muted-foreground">Subjects</p>
                          <p className="font-bold">{exam.subjects.length}</p>
                        </div>
                        <div className="text-center p-2 bg-muted/30 rounded">
                          <p className="text-xs text-muted-foreground">Average</p>
                          <p className="font-bold text-primary">
                            {Math.round(exam.subjects.reduce((sum, s) => sum + (s.marks / s.max_marks) * 100, 0) / exam.subjects.length)}%
                          </p>
                        </div>
                        <div className="text-center p-2 bg-muted/30 rounded">
                          <p className="text-xs text-muted-foreground">Status</p>
                          <Badge variant={exam.subjects.every(s => s.marks >= s.passing_marks) ? 'default' : 'destructive'}>
                            {exam.subjects.every(s => s.marks >= s.passing_marks) ? 'Passed' : 'Failed'}
                          </Badge>
                        </div>
                      </div>
                      <div className="table-responsive overflow-x-auto mt-2">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left py-1">Subject</th>
                              <th className="text-right py-1">Marks</th>
                              <th className="text-right py-1">Max</th>
                              <th className="text-right py-1">%</th>
                              <th className="text-center py-1">Grade</th>
                            </tr>
                          </thead>
                          <tbody>
                            {exam.subjects.map((sub, i) => (
                              <tr key={i} className="border-b last:border-0">
                                <td className="py-1">{sub.subject}</td>
                                <td className="text-right">{sub.marks}</td>
                                <td className="text-right">{sub.max_marks}</td>
                                <td className="text-right">{Math.round((sub.marks / sub.max_marks) * 100)}%</td>
                                <td className="text-center">
                                  <Badge variant="default">{sub.grade || 'N/A'}</Badge>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>⚡ Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" className="gap-2">
            <Eye className="h-4 w-4" /> View Attendance
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <DollarSign className="h-4 w-4" /> View Fees
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <GraduationCap className="h-4 w-4" /> View Results
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" /> Report Card
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <FileText className="h-4 w-4" /> Fee Receipt
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Calendar className="h-4 w-4" /> Timetable
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <BookOpen className="h-4 w-4" /> Homework
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}