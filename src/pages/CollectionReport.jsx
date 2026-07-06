import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Loader2, AlertCircle, RefreshCw, Download, DollarSign, Calendar, Users } from 'lucide-react';
import { useMonthlyCollection, useDailyCollection, useTotalCollection } from '../hooks/useFees';
import { toast } from 'sonner';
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

const COLORS = ['#4f46e5', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

const currentMonth = new Date().toISOString().slice(0, 7);
const today = new Date().toISOString().split('T')[0];

export function CollectionReport() {
  const [period, setPeriod] = useState('month'); // 'day', 'week', 'month', 'year'
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  // Determine which API to call based on period
  let collectionData;
  let isLoading, isError, refetch;

  if (period === 'day') {
    const result = useDailyCollection(selectedDate);
    collectionData = result.data;
    isLoading = result.isLoading;
    isError = result.isError;
    refetch = result.refetch;
  } else if (period === 'month') {
    const result = useMonthlyCollection(selectedMonth);
    collectionData = result.data;
    isLoading = result.isLoading;
    isError = result.isError;
    refetch = result.refetch;
  } else {
    // For week or year, we'll use a combination or a custom hook – but we'll keep it simple for now
    // For week, we can use useTotalCollection with range
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    const endDate = new Date();
    const result = useTotalCollection(startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]);
    collectionData = result.data;
    isLoading = result.isLoading;
    isError = result.isError;
    refetch = result.refetch;
    // We'll display a placeholder for week/year
  }

  const handleExport = () => {
    if (!collectionData) return;
    const data = collectionData.records || [];
    if (data.length === 0) {
      toast.error('No data to export.');
      return;
    }
    const headers = ['Date', 'Amount', 'Mode'];
    const rows = data.map(r => [
      r.payment_date,
      r.amount,
      r.payment_mode
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `collection-report-${period}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported successfully!');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load collection report.</p>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  // Prepare data for charts
  const dailyData = collectionData?.dailyBreakdown
    ? Object.entries(collectionData.dailyBreakdown).map(([date, amount]) => ({ date, amount }))
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Collection Report</h1>
          <p className="text-muted-foreground">View fee collection breakdown by period.</p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={!collectionData?.records?.length} className="gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Period</label>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger>
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Daily</SelectItem>
              <SelectItem value="week">Weekly</SelectItem>
              <SelectItem value="month">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {period === 'day' && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Date</label>
            <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
          </div>
        )}
        {period === 'month' && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Month</label>
            <Input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} />
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Collection</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{(collectionData?.total || 0).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{collectionData?.totalCount || 0} transactions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Average Per Day</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{collectionData?.total && collectionData.totalCount
                ? Math.round(collectionData.total / collectionData.totalCount).toLocaleString()
                : 0}
            </div>
            <p className="text-xs text-muted-foreground">Based on {collectionData?.totalCount || 0} transactions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Most Used Mode</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {collectionData?.byMode
                ? Object.entries(collectionData.byMode).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'
                : 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">By total amount</p>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      {dailyData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Daily Collection Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" tickFormatter={(date) => new Date(date).getDate().toString()} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="amount" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Payment Mode Breakdown */}
      {collectionData?.byMode && (
        <Card>
          <CardHeader>
            <CardTitle>Collection by Payment Mode</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={Object.entries(collectionData.byMode).map(([mode, amount]) => ({ name: mode, value: amount }))}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {Object.entries(collectionData.byMode).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}