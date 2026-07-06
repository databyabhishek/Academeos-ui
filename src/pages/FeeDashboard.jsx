import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { Progress } from '../components/ui/progress';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  DollarSign,
  TrendingUp,
  Users,
  Clock,
  Calendar,
  AlertCircle,
  Wallet
} from 'lucide-react';
import {
  useDailyCollection,
  useMonthlyCollection,
  useOutstandingBalance,
  usePendingStudentCount,
} from '../hooks/useFees';
import { useDashboardMetrics } from '../hooks/useDashboard';

const COLORS = ['#4f46e5', '#22c55e', '#f59e0b', '#ef4444'];
const currentMonth = new Date().toISOString().slice(0, 7);
const today = new Date().toISOString().split('T')[0];

export function FeeDashboard() {
  // Get today's collection
  const { data: dailyData, isLoading: dailyLoading } = useDailyCollection(today);
  const { data: monthlyData, isLoading: monthlyLoading } = useMonthlyCollection(currentMonth);
  const { data: outstanding, isLoading: outstandingLoading } = useOutstandingBalance();
  const { data: pendingCount, isLoading: pendingLoading } = usePendingStudentCount();
  const { data: metrics, isLoading: metricsLoading } = useDashboardMetrics();

  // Calculate total collection from monthly data
  const totalCollection = monthlyData?.total || 0;
  const dailyCollection = dailyData?.total || 0;

  // Prepare data for pie chart (fees breakdown) – placeholder for now
  const feeBreakdown = [
    { name: 'Paid', value: metrics ? metrics.presentToday * 100 : 0 },
    { name: 'Pending', value: 0 },
    { name: 'Overdue', value: 0 },
  ];

  const isLoading = dailyLoading || monthlyLoading || outstandingLoading || pendingLoading || metricsLoading;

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
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fee Dashboard</h1>
          <p className="text-muted-foreground">Real-time fee collection overview.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-white dark:bg-slate-900 px-4 py-2 rounded-lg border shadow-sm">
          <Calendar className="h-4 w-4" />
          <span>Updated: {new Date().toLocaleString()}</span>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Monthly Collection</CardTitle>
            <div className="rounded-full bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
              <DollarSign className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalCollection.toLocaleString()}</div>
            <div className="flex items-center gap-1 text-xs text-green-600">
              <TrendingUp className="h-3 w-3" /> +12% from last month
            </div>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Today's Collection</CardTitle>
            <div className="rounded-full bg-emerald-100 p-2 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
              <Wallet className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">₹{dailyCollection.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{dailyData?.count || 0} transactions today</p>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-rose-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Balance</CardTitle>
            <div className="rounded-full bg-rose-100 p-2 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">
              <AlertCircle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-600">₹{outstanding?.toLocaleString() || 0}</div>
            <p className="text-xs text-muted-foreground">Needs attention</p>
          </CardContent>
        </Card>

        <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent pointer-events-none"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Students with Pending Fees</CardTitle>
            <div className="rounded-full bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount || 0}</div>
            <p className="text-xs text-muted-foreground">Need to follow up</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Collection Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {monthlyData?.dailyBreakdown ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={Object.entries(monthlyData.dailyBreakdown).map(([date, amount]) => ({
                    date,
                    amount
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tickFormatter={(date) => new Date(date).getDate().toString()} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                No collection data available.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fee Status Overview</CardTitle>
          </CardHeader>
          <CardContent className="h-72 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p>Fee breakdown coming soon.</p>
              <p className="text-sm">(Data will be available after fee structures are assigned)</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}