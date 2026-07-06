import { useState, useEffect, useRef, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { useStudents } from '../hooks/useStudents';
import { useAttendanceByDate, useUpsertAttendanceBatch } from '../hooks/useAttendance';
import { useAuthStore } from '../store/authStore';
import { CheckCircle, XCircle, Clock, AlertCircle, Loader2, Save } from 'lucide-react';

export function Attendance() {
  const [selectedBatch, setSelectedBatch] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  const profile = useAuthStore((state) => state.profile);
  const canManage = profile?.role === 'institute_admin' || profile?.role === 'teacher';

  const { data: students = [], isLoading: studentsLoading } = useStudents();
  const { data: existingAttendance, isLoading: attendanceLoading, refetch: refetchAttendance } = useAttendanceByDate(
    selectedDate,
    selectedBatch || null
  );
  const upsertAttendance = useUpsertAttendanceBatch();

  const batches = useMemo(() => {
    return [...new Set(students.map(s => s.batch))].filter(Boolean);
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => s.batch === selectedBatch);
  }, [students, selectedBatch]);

  const initKeyRef = useRef('');

  useEffect(() => {
    if (!selectedBatch || filteredStudents.length === 0) {
      setAttendanceData({});
      initKeyRef.current = '';
      return;
    }

    const currentKey = `${selectedBatch}-${selectedDate}`;
    if (currentKey === initKeyRef.current) return;

    const initialData = {};
    filteredStudents.forEach(student => {
      initialData[student.id] = 'Present';
    });

    if (existingAttendance && existingAttendance.length > 0) {
      existingAttendance.forEach(record => {
        if (initialData[record.student_id] !== undefined) {
          initialData[record.student_id] = record.status;
        }
      });
    }

    setAttendanceData(initialData);
    initKeyRef.current = currentKey;
  }, [selectedBatch, selectedDate, filteredStudents, existingAttendance]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceData(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSaveAttendance = async () => {
    if (!selectedBatch || filteredStudents.length === 0) {
      setSaveError('Please select a batch with students.');
      return;
    }

    setIsSaving(true);
    setSaveError('');
    setSaveSuccess(false);

    try {
      const records = filteredStudents.map(student => ({
        student_id: student.id,
        batch_id: selectedBatch,
        attendance_date: selectedDate,
        status: attendanceData[student.id] || 'Present',
        remarks: '',
        marked_by: profile?.id,
      }));

      await upsertAttendance.mutateAsync(records);
      await refetchAttendance();

      if (existingAttendance && existingAttendance.length > 0) {
        const merged = { ...attendanceData };
        existingAttendance.forEach(record => {
          if (merged[record.student_id] !== undefined) {
            merged[record.student_id] = record.status;
          }
        });
        setAttendanceData(merged);
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      setSaveError(error.message || 'Failed to save attendance.');
    } finally {
      setIsSaving(false);
    }
  };

  const totalStudents = filteredStudents.length;
  const presentCount = Object.values(attendanceData).filter(s => s === 'Present').length;
  const absentCount = Object.values(attendanceData).filter(s => s === 'Absent').length;
  const leaveCount = Object.values(attendanceData).filter(s => s === 'Leave').length;
  const lateCount = Object.values(attendanceData).filter(s => s === 'Late').length;
  const markedCount = Object.keys(attendanceData).length;

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'Present': return 'default';
      case 'Absent': return 'destructive';
      case 'Leave': return 'secondary';
      case 'Late': return 'outline';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Present': return <CheckCircle className="h-4 w-4" />;
      case 'Absent': return <XCircle className="h-4 w-4" />;
      case 'Leave': return <Clock className="h-4 w-4" />;
      case 'Late': return <AlertCircle className="h-4 w-4" />;
      default: return null;
    }
  };

  if (studentsLoading || attendanceLoading) {
    return <div className="flex items-center justify-center h-96"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
          <p className="text-muted-foreground">Mark and manage student attendance.</p>
        </div>
        {canManage && (
          <Button onClick={handleSaveAttendance} disabled={isSaving || !selectedBatch || filteredStudents.length === 0} className="gap-2 shadow-lg shadow-primary/20">
            {isSaving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : <><Save className="h-4 w-4" /> Save Attendance</>}
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Total Students</CardTitle><div className="rounded-full bg-primary/10 p-2 text-primary"><CheckCircle className="h-4 w-4" /></div></CardHeader><CardContent><div className="text-2xl font-bold">{totalStudents}</div><p className="text-xs text-muted-foreground">In {selectedBatch || 'No batch selected'}</p></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Present</CardTitle><div className="rounded-full bg-green-100 p-2 text-green-600"><CheckCircle className="h-4 w-4" /></div></CardHeader><CardContent><div className="text-2xl font-bold text-green-600">{presentCount}</div><p className="text-xs text-muted-foreground">{totalStudents > 0 ? Math.round((presentCount/totalStudents)*100) : 0}%</p></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Absent</CardTitle><div className="rounded-full bg-red-100 p-2 text-red-600"><XCircle className="h-4 w-4" /></div></CardHeader><CardContent><div className="text-2xl font-bold text-red-600">{absentCount}</div><p className="text-xs text-muted-foreground">{totalStudents > 0 ? Math.round((absentCount/totalStudents)*100) : 0}%</p></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">On Leave</CardTitle><div className="rounded-full bg-yellow-100 p-2 text-yellow-600"><Clock className="h-4 w-4" /></div></CardHeader><CardContent><div className="text-2xl font-bold text-yellow-600">{leaveCount}</div><p className="text-xs text-muted-foreground">{totalStudents > 0 ? Math.round((leaveCount/totalStudents)*100) : 0}%</p></CardContent></Card>
        <Card><CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Late</CardTitle><div className="rounded-full bg-blue-100 p-2 text-blue-600"><AlertCircle className="h-4 w-4" /></div></CardHeader><CardContent><div className="text-2xl font-bold text-blue-600">{lateCount}</div><p className="text-xs text-muted-foreground">{totalStudents > 0 ? Math.round((lateCount/totalStudents)*100) : 0}%</p></CardContent></Card>
      </div>

      {saveSuccess && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2"><CheckCircle className="h-4 w-4" /> Attendance saved successfully!</div>}
      {saveError && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2"><AlertCircle className="h-4 w-4" /> {saveError}</div>}

      <Card><CardHeader><CardTitle>Mark Attendance</CardTitle></CardHeader><CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2"><Label htmlFor="batch">Select Batch</Label><Select value={selectedBatch} onValueChange={setSelectedBatch}><SelectTrigger><SelectValue placeholder="Choose a batch..." /></SelectTrigger><SelectContent>{batches.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label htmlFor="date">Select Date</Label><input id="date" type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" /></div>
        </div>
      </CardContent></Card>

      {selectedBatch && filteredStudents.length > 0 ? (
        <Card><CardHeader><CardTitle>{selectedBatch} - {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</CardTitle><p className="text-sm text-muted-foreground">{markedCount} of {totalStudents} students marked</p></CardHeader><CardContent>
          {/* ✅ TABLE WRAPPED WITH RESPONSIVE CLASS */}
          <div className="table-responsive overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">#</th>
                  <th className="pb-2 font-medium">Admission No</th>
                  <th className="pb-2 font-medium">Student Name</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student, index) => {
                  const currentStatus = attendanceData[student.id] || 'Present';
                  return (
                    <tr key={student.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="py-3">{index + 1}</td>
                      <td className="py-3 font-mono text-xs">{student.admission_no || '-'}</td>
                      <td className="py-3 font-medium">{student.name}</td>
                      <td className="py-3">
                        <Badge variant={getStatusBadgeVariant(currentStatus)} className="gap-1">
                          {getStatusIcon(currentStatus)}{currentStatus}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex justify-end gap-1 flex-wrap">
                          {canManage ? ['Present','Absent','Leave','Late'].map(status => (
                            <Button key={status} type="button" size="sm" variant={currentStatus === status ? 'default' : 'outline'} className={`h-7 px-2 text-xs cursor-pointer ${currentStatus === status ? 'ring-2 ring-primary ring-offset-2' : ''}`} onClick={() => handleStatusChange(student.id, status)}>
                              {status}
                            </Button>
                          )) : <Badge variant={getStatusBadgeVariant(currentStatus)}>{currentStatus}</Badge>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent></Card>
      ) : selectedBatch ? <Card><CardContent className="py-12 text-center text-muted-foreground"><p>No students in this batch</p></CardContent></Card> : <Card><CardContent className="py-12 text-center text-muted-foreground"><p>Select a batch</p></CardContent></Card>}
    </div>
  );
}