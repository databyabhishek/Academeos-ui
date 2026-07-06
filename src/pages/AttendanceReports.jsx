import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Loader2, Download } from 'lucide-react';
import { useStudents } from '../hooks/useStudents';
import {
  useStudentReport,
  useBatchReport,
  useDailyReport,
  useMonthlyReport,
} from '../hooks/useAttendance';

// Helper to get today in YYYY-MM-DD
const today = new Date().toISOString().split('T')[0];
const currentMonth = today.slice(0, 7); // YYYY-MM

// Export CSV helper
const exportCSV = (data, filename, headers) => {
  if (!data || data.length === 0) return;
  const rows = data.map(row => headers.map(h => row[h] ?? '').join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export function AttendanceReports() {
  const [activeTab, setActiveTab] = useState('student');

  // Common state
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [reportDate, setReportDate] = useState(today);
  const [month, setMonth] = useState(currentMonth);

  // Fetch students for dropdown
  const { data: students = [], isLoading: studentsLoading } = useStudents();

  // Unique batches
  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  // React Query hooks
  const studentReport = useStudentReport(selectedStudent, startDate, endDate);
  const batchReport = useBatchReport(selectedBatch, startDate, endDate);
  const dailyReport = useDailyReport(reportDate, selectedBatch || null);
  const monthlyReport = useMonthlyReport(month, selectedBatch || null);

  // Handlers
  const handleExportStudent = () => {
    if (!studentReport.data) return;
    const data = studentReport.data.records?.map(r => ({
      date: r.attendance_date,
      status: r.status,
    })) || [];
    exportCSV(data, 'student-attendance.csv', ['date', 'status']);
  };

  const handleExportBatch = () => {
    if (!batchReport.data) return;
    const data = batchReport.data.studentDetails?.map(s => ({
      name: s.name,
      present: s.present,
      absent: s.absent,
      leave: s.leave,
      late: s.late,
      total: s.total,
      percentage: Math.round((s.present / s.total) * 100) || 0,
    })) || [];
    exportCSV(data, 'batch-report.csv', ['name', 'present', 'absent', 'leave', 'late', 'total', 'percentage']);
  };

  const handleExportDaily = () => {
    if (!dailyReport.data) return;
    const data = dailyReport.data.map(r => ({
      student: r.student.name,
      batch: r.student.batch,
      status: r.status,
    }));
    exportCSV(data, 'daily-report.csv', ['student', 'batch', 'status']);
  };

  const handleExportMonthly = () => {
    if (!monthlyReport.data) return;
    const data = monthlyReport.data.map(d => ({
      date: d.date,
      present: d.present,
      absent: d.absent,
      leave: d.leave,
      late: d.late,
      total: d.total,
      percentage: d.percentage,
    }));
    exportCSV(data, 'monthly-report.csv', ['date', 'present', 'absent', 'leave', 'late', 'total', 'percentage']);
  };

  // Helper for render status badge (reuse from Attendance page)
  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'Present': return 'default';
      case 'Absent': return 'destructive';
      case 'Leave': return 'secondary';
      case 'Late': return 'outline';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Attendance Reports</h1>
        <p className="text-muted-foreground">Analyze attendance data with detailed reports.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="student">Student</TabsTrigger>
          <TabsTrigger value="batch">Batch</TabsTrigger>
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>

        {/* -------- Student Report -------- */}
        <TabsContent value="student">
          <Card>
            <CardHeader>
              <CardTitle>Student Attendance Report</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Student</Label>
                  <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map(s => (
                        <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </div>

              {studentReport.isLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
              ) : studentReport.isError ? (
                <div className="text-red-600 text-center py-4">Error loading report: {studentReport.error?.message}</div>
              ) : studentReport.data ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
                    <div className="bg-muted p-3 rounded-lg"><p className="text-sm text-muted-foreground">Total Days</p><p className="text-2xl font-bold">{studentReport.data.totalDays}</p></div>
                    <div className="bg-green-50 p-3 rounded-lg"><p className="text-sm text-muted-foreground">Present</p><p className="text-2xl font-bold text-green-600">{studentReport.data.present}</p></div>
                    <div className="bg-red-50 p-3 rounded-lg"><p className="text-sm text-muted-foreground">Absent</p><p className="text-2xl font-bold text-red-600">{studentReport.data.absent}</p></div>
                    <div className="bg-yellow-50 p-3 rounded-lg"><p className="text-sm text-muted-foreground">Leave</p><p className="text-2xl font-bold text-yellow-600">{studentReport.data.leave}</p></div>
                    <div className="bg-blue-50 p-3 rounded-lg"><p className="text-sm text-muted-foreground">Late</p><p className="text-2xl font-bold text-blue-600">{studentReport.data.late}</p></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-medium">Attendance Percentage: <span className="text-primary">{studentReport.data.percentage}%</span></p>
                    <Button size="sm" variant="outline" onClick={handleExportStudent}><Download className="h-4 w-4 mr-1" /> Export CSV</Button>
                  </div>
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">Select a student and date range to view report.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* -------- Batch Report -------- */}
        <TabsContent value="batch">
          <Card>
            <CardHeader><CardTitle>Batch Attendance Report</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Batch</Label>
                  <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {batches.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </div>

              {batchReport.isLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
              ) : batchReport.isError ? (
                <div className="text-red-600 text-center py-4">Error loading report: {batchReport.error?.message}</div>
              ) : batchReport.data ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
                    <div className="bg-muted p-3 rounded-lg"><p className="text-sm text-muted-foreground">Students</p><p className="text-2xl font-bold">{batchReport.data.totalStudents}</p></div>
                    <div className="bg-green-50 p-3 rounded-lg"><p className="text-sm text-muted-foreground">Present</p><p className="text-2xl font-bold text-green-600">{batchReport.data.present}</p></div>
                    <div className="bg-red-50 p-3 rounded-lg"><p className="text-sm text-muted-foreground">Absent</p><p className="text-2xl font-bold text-red-600">{batchReport.data.absent}</p></div>
                    <div className="bg-yellow-50 p-3 rounded-lg"><p className="text-sm text-muted-foreground">Leave</p><p className="text-2xl font-bold text-yellow-600">{batchReport.data.leave}</p></div>
                    <div className="bg-blue-50 p-3 rounded-lg"><p className="text-sm text-muted-foreground">Late</p><p className="text-2xl font-bold text-blue-600">{batchReport.data.late}</p></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-medium">Overall Attendance: <span className="text-primary">{batchReport.data.percentage}%</span></p>
                    <Button size="sm" variant="outline" onClick={handleExportBatch}><Download className="h-4 w-4 mr-1" /> Export CSV</Button>
                  </div>
                  {batchReport.data.studentDetails?.length > 0 && (
                    <div className="overflow-x-auto mt-4">
                      <table className="table-responsive overflow-x-auto">
                        <thead><tr className="border-b"><th className="text-left py-2">Student</th><th className="text-center">Present</th><th className="text-center">Absent</th><th className="text-center">Leave</th><th className="text-center">Late</th><th className="text-center">Total</th><th className="text-center">%</th></tr></thead>
                        <tbody>
                          {batchReport.data.studentDetails.map(s => (
                            <tr key={s.name} className="border-b"><td className="py-2">{s.name}</td><td className="text-center">{s.present}</td><td className="text-center">{s.absent}</td><td className="text-center">{s.leave}</td><td className="text-center">{s.late}</td><td className="text-center">{s.total}</td><td className="text-center font-medium">{Math.round((s.present/s.total)*100)||0}%</td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">Select a batch and date range to view report.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* -------- Daily Report -------- */}
        <TabsContent value="daily">
          <Card>
            <CardHeader><CardTitle>Daily Attendance Report</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" value={reportDate} onChange={(e) => setReportDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Batch (Optional)</Label>
                  <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                    <SelectTrigger><SelectValue placeholder="All batches" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All</SelectItem>
                      {batches.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {dailyReport.isLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
              ) : dailyReport.isError ? (
                <div className="text-red-600 text-center py-4">Error loading report: {dailyReport.error?.message}</div>
              ) : dailyReport.data && dailyReport.data.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <Button size="sm" variant="outline" onClick={handleExportDaily}><Download className="h-4 w-4 mr-1" /> Export CSV</Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="table-responsive overflow-x-auto">
                      <thead><tr className="border-b"><th className="text-left py-2">Student</th><th className="text-left">Batch</th><th className="text-left">Status</th></tr></thead>
                      <tbody>
                        {dailyReport.data.map(record => (
                          <tr key={record.id} className="border-b">
                            <td className="py-2 font-medium">{record.student.name}</td>
                            <td>{record.student.batch}</td>
                            <td><span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${getStatusBadgeVariant(record.status) === 'default' ? 'primary' : 'muted'}`}>{record.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">No attendance records found for this date.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* -------- Monthly Report -------- */}
        <TabsContent value="monthly">
          <Card>
            <CardHeader><CardTitle>Monthly Attendance Summary</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Month</Label>
                  <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Batch (Optional)</Label>
                  <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                    <SelectTrigger><SelectValue placeholder="All batches" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All</SelectItem>
                      {batches.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {monthlyReport.isLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
              ) : monthlyReport.isError ? (
                <div className="text-red-600 text-center py-4">Error loading report: {monthlyReport.error?.message}</div>
              ) : monthlyReport.data && monthlyReport.data.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <Button size="sm" variant="outline" onClick={handleExportMonthly}><Download className="h-4 w-4 mr-1" /> Export CSV</Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="table-responsive overflow-x-auto">
                      <thead><tr className="border-b"><th className="text-left py-2">Date</th><th className="text-center">Present</th><th className="text-center">Absent</th><th className="text-center">Leave</th><th className="text-center">Late</th><th className="text-center">Total</th><th className="text-center">%</th></tr></thead>
                      <tbody>
                        {monthlyReport.data.map(day => (
                          <tr key={day.date} className="border-b">
                            <td className="py-2">{new Date(day.date).toLocaleDateString()}</td>
                            <td className="text-center">{day.present}</td>
                            <td className="text-center">{day.absent}</td>
                            <td className="text-center">{day.leave}</td>
                            <td className="text-center">{day.late}</td>
                            <td className="text-center">{day.total}</td>
                            <td className="text-center font-medium">{day.percentage}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">No data for the selected month.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}