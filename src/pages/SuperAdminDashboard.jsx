import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { Badge } from '../components/ui/badge';
import { Link } from 'react-router-dom';
import {
  Users,
  Building2,
  UserCheck,
  School,
  DollarSign,
  Calendar,
  AlertCircle,
  BarChart3,
  PieChart as PieChartIcon,   // ← Renamed
  RefreshCw,
  PlusCircle,
  Settings,
  Flag,
  HardDrive,
  UserPlus,
  ClipboardList,
  CreditCard,
  Shield,
} from 'lucide-react';
import {
  useDashboardMetrics,
  useRecentActivity,
  useSubscriptionDistribution,
  useGrowthTrend,
  useLatestSignups,
  useActiveUsersTrend,
  useRevenueTrend,
} from '../hooks/useSuperAdmin';
import { useAuthStore } from '../store/authStore';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,      // ← From recharts (keep as is)
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  Legend,
} from 'recharts';

const COLORS = ['#4f46e5', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

export function SuperAdminDashboard() {
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);

  // Security: only super_admin can access
  useEffect(() => {
    if (profile && profile.role !== 'super_admin') {
      navigate('/');
    }
  }, [profile, navigate]);

  const { data: metrics, isLoading: metricsLoading, isError: metricsError } = useDashboardMetrics();
  const { data: recentActivity, isLoading: activityLoading } = useRecentActivity(10);
  const { data: subscriptionData, isLoading: subLoading } = useSubscriptionDistribution();
  const { data: growthData, isLoading: growthLoading } = useGrowthTrend();
  const { data: latestSignups, isLoading: signupsLoading } = useLatestSignups(5);
  const { data: activeUsersTrend, isLoading: usersTrendLoading } = useActiveUsersTrend();
  const { data: revenueTrend, isLoading: revenueLoading } = useRevenueTrend();

  const isLoading = metricsLoading || activityLoading || subLoading || growthLoading || signupsLoading || usersTrendLoading || revenueLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
          {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (metricsError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load dashboard data.</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  const formatCurrency = (amount) => `₹${(amount || 0).toLocaleString()}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Super Admin Dashboard</h1>
          <p className="text-muted-foreground">Overview of your entire platform.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/super-admin/institutes/new">
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <PlusCircle className="h-4 w-4" /> New Institute
            </Button>
          </Link>
          <Button variant="outline" onClick={() => window.location.reload()} className="gap-2">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Institutes</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.totalInstitutes || 0}</div>
            <p className="text-xs text-muted-foreground">Active: {metrics?.activeInstitutes || 0}</p>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Building2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{metrics?.activeInstitutes || 0}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Suspended</CardTitle>
            <Building2 className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-600">{metrics?.suspendedInstitutes || 0}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Trial</CardTitle>
            <Building2 className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{metrics?.trialInstitutes || 0}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.totalStudents || 0}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Staff</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.totalStaff || 0}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Parents</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.totalParents || 0}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Health</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <Badge variant={metrics?.platformHealth === 'Healthy' ? 'default' : 'destructive'}>
                {metrics?.platformHealth || 'Unknown'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Institute Growth</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {growthData && growthData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={growthData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No data.</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Subscription Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {subscriptionData && subscriptionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={subscriptionData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80}>
                    {subscriptionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No data.</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Revenue & Active Users Trends */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue (Placeholder)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {revenueTrend && revenueTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => `₹${value}`} />
                  <Bar dataKey="revenue" fill="#4f46e5" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No revenue data.</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Users Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {activeUsersTrend && activeUsersTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activeUsersTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No data.</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Latest Signups */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>🔄 Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 max-h-64 overflow-y-auto">
            {recentActivity && recentActivity.length > 0 ? (
              recentActivity.slice(0, 10).map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm border-b pb-3 last:border-0">
                  <div className="rounded-full bg-muted p-1.5 mt-0.5">
                    {item.type === 'institute_created' && <Building2 className="h-3 w-3" />}
                    {item.type === 'institute_suspended' && <AlertCircle className="h-3 w-3" />}
                    {item.type === 'user_signed_up' && <UserCheck className="h-3 w-3" />}
                    {item.type === 'user_invited' && <UserPlus className="h-3 w-3" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.status && `Status: ${item.status}`}
                      {item.role && `Role: ${item.role}`}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.time).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center text-muted-foreground py-4">No recent activity.</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>👤 Latest Signups</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 max-h-64 overflow-y-auto">
            {latestSignups && latestSignups.length > 0 ? (
              latestSignups.map((user, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm border-b pb-3 last:border-0">
                  <div className="rounded-full bg-primary/10 p-1.5 mt-0.5">
                    <UserCheck className="h-3 w-3 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{user.full_name || 'Unknown'}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                    <Badge variant="secondary" className="text-xs">{user.role}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(user.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center text-muted-foreground py-4">No signups yet.</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>⚡ Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link to="/super-admin/institutes/new">
            <Button variant="default" className="gap-2">
              <PlusCircle className="h-4 w-4" /> Create Institute
            </Button>
          </Link>
          <Link to="/super-admin/plans">
            <Button variant="outline" className="gap-2">
              <CreditCard className="h-4 w-4" /> Manage Plans
            </Button>
          </Link>
          <Link to="/feature-flags">
            <Button variant="outline" className="gap-2">
              <Flag className="h-4 w-4" /> Feature Flags
            </Button>
          </Link>
          <Link to="/super-admin/users">
            <Button variant="outline" className="gap-2">
              <Users className="h-4 w-4" /> User Management
            </Button>
          </Link>
          <Link to="/super-admin/audit">
            <Button variant="outline" className="gap-2">
              <ClipboardList className="h-4 w-4" /> Audit Logs
            </Button>
          </Link>
          <Link to="/super-admin/billing">
            <Button variant="outline" className="gap-2">
              <DollarSign className="h-4 w-4" /> Billing
            </Button>
          </Link>
          <Link to="/super-admin/settings">
            <Button variant="outline" className="gap-2">
              <Settings className="h-4 w-4" /> System Settings
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}