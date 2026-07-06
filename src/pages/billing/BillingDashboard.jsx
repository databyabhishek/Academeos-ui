import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { Badge } from '../../components/ui/badge';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  Users,
  Calendar,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  PlusCircle,
  FileText,
  CreditCard,
  Gift,
  BarChart3,
} from 'lucide-react';
import {
  useAllSubscriptions,
  useExpiringSubscriptions,
} from '../../hooks/billing/useSubscriptions';
import {
  usePlans,
} from '../../hooks/billing/usePlans';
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
  LineChart,
  Line,
  CartesianGrid,
  Legend,
} from 'recharts';

const COLORS = ['#4f46e5', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

export function BillingDashboard() {
  const { data: subscriptionsData, isLoading: subsLoading } = useAllSubscriptions({}, { limit: 1000 });
  const { data: expiring, isLoading: expiringLoading } = useExpiringSubscriptions(7);
  const { data: plans, isLoading: plansLoading } = usePlans({ is_active: true });

  const subscriptions = subscriptionsData?.data || [];
  const totalCount = subscriptionsData?.count || 0;

  // Compute metrics
  const totalSubs = totalCount;
  const activeSubs = subscriptions.filter(s => s.status === 'active').length;
  const trialSubs = subscriptions.filter(s => s.status === 'trial').length;
  const expiredSubs = subscriptions.filter(s => s.status === 'expired').length;
  const cancelledSubs = subscriptions.filter(s => s.status === 'cancelled').length;

  // Revenue (placeholder – you'd sum invoice amounts)
  const monthlyRevenue = 0; // placeholder
  const annualRevenue = 0; // placeholder
  const churnRate = 0; // placeholder

  // Plan distribution (for pie chart)
  const planMap = {};
  subscriptions.forEach(s => {
    const planName = s.plan?.name || 'Unknown';
    planMap[planName] = (planMap[planName] || 0) + 1;
  });
  const planDistribution = Object.entries(planMap).map(([name, value]) => ({ name, value }));

  // Status distribution
  const statusMap = {
    active: activeSubs,
    trial: trialSubs,
    expired: expiredSubs,
    cancelled: cancelledSubs,
  };
  const statusData = Object.entries(statusMap)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({ name, value }));

  const isLoading = subsLoading || expiringLoading || plansLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Billing Dashboard</h1>
          <p className="text-muted-foreground">Overview of revenue, subscriptions, and billing activity.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/super-admin/plans/new">
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <PlusCircle className="h-4 w-4" /> New Plan
            </Button>
          </Link>
          <Button variant="outline" onClick={() => window.location.reload()} className="gap-2">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Subscriptions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSubs}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Badge variant="default" className="bg-green-500">Active</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{activeSubs}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Trial</CardTitle>
            <Badge variant="secondary">Trial</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{trialSubs}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Expired</CardTitle>
            <Badge variant="destructive">Expired</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{expiredSubs}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{(monthlyRevenue || 0).toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{churnRate}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Expiring Subscriptions Alert */}
      {expiring && expiring.length > 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div>
            <p className="font-medium text-yellow-800 dark:text-yellow-300">
              {expiring.length} subscription(s) expiring within 7 days.
            </p>
            <p className="text-sm text-yellow-700 dark:text-yellow-400">
              {expiring.map(s => s.tenant?.name).join(', ')}
            </p>
          </div>
          <Link to="/super-admin/subscriptions?status=active&sort=expiry" className="ml-auto text-sm text-yellow-800 dark:text-yellow-300 underline">
            View
          </Link>
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Subscription Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {planDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={planDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {planDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No data available.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Breakdown</CardTitle>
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
                No data available.
              </div>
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
          <Link to="/super-admin/plans/new">
            <Button variant="default" className="gap-2">
              <PlusCircle className="h-4 w-4" /> New Plan
            </Button>
          </Link>
          <Link to="/super-admin/plans">
            <Button variant="outline" className="gap-2">
              <CreditCard className="h-4 w-4" /> Manage Plans
            </Button>
          </Link>
          <Link to="/super-admin/subscriptions">
            <Button variant="outline" className="gap-2">
              <Users className="h-4 w-4" /> Subscriptions
            </Button>
          </Link>
          <Link to="/super-admin/invoices">
            <Button variant="outline" className="gap-2">
              <FileText className="h-4 w-4" /> Invoices
            </Button>
          </Link>
          <Link to="/super-admin/coupons">
            <Button variant="outline" className="gap-2">
              <Gift className="h-4 w-4" /> Coupons
            </Button>
          </Link>
          <Link to="/super-admin/usage">
            <Button variant="outline" className="gap-2">
              <BarChart3 className="h-4 w-4" /> Usage
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}