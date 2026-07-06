import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import {
  useTeachers,
  useTeacherAttendanceByDate,
  useMarkTeacherAttendance,
  useUpdateTeacherAttendance,
} from '../hooks/useStaff';
import { useAuthStore } from '../store/authStore';
import { Loader2, CheckCircle, XCircle, Clock, AlertCircle, Save } from 'lucide-react';
import { toast } from 'sonner';

export function TeacherAttendance() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [attendanceData, setAttendanceData] = useState({});

  const profile = useAuthStore((state) => state.profile);
  const isAdmin = profile?.role === 'institute_admin';

  const { data: teachers = [], isLoading: teachersLoading } = useTeachers({ designation: 'Teacher' });
  const { data: existingRecords = [], isLoading: recordsLoading, refetch } = useTeacherAttendanceByDate(
    selectedDate,
    selectedTeacher || null
  );

  const markAttendance = useMarkTeacherAttendance();
  const updateAttendance = useUpdateTeacherAttendance();

  // Initialize attendance data from existing records
  const filteredTeachers = selectedTeacher
    ? teachers.filter(t => t.id === selectedTeacher)
    : teachers;

  // Prepare initial attendance data
  const initializeData = () => {
    const data = {};
    filteredTeachers.forEach(teacher => {
      const existing = existingRecords.find(r => r.teacher_id === teacher.id);
      data[teacher.id] = existing ? existing.status : 'Present';
    });
    return data;
  };

  const [attendance, setAttendance] = useState(() => initializeData());
  const [isSaving, setIsSaving] = useState(false);

  // Update when filteredTeachers or existingRecords change
  // We'll handle via useEffect
  // But we'll just recompute when needed.

  const handleStatusChange = (teacherId, status) => {
    setAttendance(prev => ({ ...prev, [teacherId]: status }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // For each teacher, either create or update
      const promises = filteredTeachers.map(async (teacher) => {
        const status = attendance[teacher.id] || 'Present';
        const existing = existingRecords.find(r => r.teacher_id === teacher.id);
        if (existing) {
          if (existing.status !== status) {
            await updateAttendance.mutateAsync({
              id: existing.id,
              updates: { status, remarks: '' },
            });
          }
        } else {
          await markAttendance.mutateAsync({
            teacher_id: teacher.id,
            attendance_date: selectedDate,
            status,
            remarks: '',
          });
        }
      });
      await Promise.all(promises);
      toast.success('Attendance saved successfully.');
      await refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to save attendance.');
    } finally {
      setIsSaving(false);
    }
  };

  // Re-initialize attendance when selectedTeacher or selectedDate or existingRecords change
  // We'll use a useEffect to sync
  // But for simplicity, we'll compute on render based on existingRecords

  // Actually we'll compute on the fly:
  const getAttendanceForTeacher = (teacherId) => {
    const existing = existingRecords.find(r => r.teacher_id === teacherId);
    return existing ? existing.status : attendance[teacherId] || 'Present';
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Present': return 'default';
      case 'Absent': return 'destructive';
      case 'Leave': return 'secondary';
      case 'Late': return 'outline';
      default: return 'default';
    }
  };

  if (teachersLoading || recordsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Teacher Attendance</h1>
          <p className="text-muted-foreground">Mark and manage teacher attendance.</p>
        </div>
        {isAdmin && (
          <Button onClick={handleSave} disabled={isSaving} className="gap-2 shadow-lg shadow-primary/20">
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Attendance
              </>
            )}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="teacher">Teacher</Label>
          <Select value={selectedTeacher} onValueChange={setSelectedTeacher}>
            <SelectTrigger>
              <SelectValue placeholder="All Teachers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Teachers</SelectItem>
              {teachers.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Attendance for {new Date(selectedDate).toLocaleDateString()}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {filteredTeachers.length} teachers
          </p>
        </CardHeader>
        <CardContent>
          {filteredTeachers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No teachers found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Employee Code</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTeachers.map((teacher) => {
                    const status = getAttendanceForTeacher(teacher.id);
                    return (
                      <TableRow key={teacher.id}>
                        <TableCell className="font-medium">{teacher.full_name}</TableCell>
                        <TableCell>{teacher.employee_code}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadge(status)}>
                            {status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1 flex-wrap">
                            {['Present', 'Absent', 'Leave', 'Late'].map((s) => (
                              <Button
                                key={s}
                                size="sm"
                                variant={status === s ? 'default' : 'outline'}
                                className={`h-7 px-2 text-xs cursor-pointer ${
                                  status === s ? 'ring-2 ring-primary ring-offset-2' : ''
                                }`}
                                onClick={() => handleStatusChange(teacher.id, s)}
                              >
                                {s}
                              </Button>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}