import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Loader2, AlertCircle, RefreshCw, Save, Search } from 'lucide-react';
import { useExams, useExamSubjects, useMarksByExam, useSaveStudentMarks, useUpdateStudentMarks } from '../hooks/useExams';
import { useStudents } from '../hooks/useStudents';
import { useAuthStore } from '../store/authStore';
import { toast } from 'sonner';

export function MarksEntry() {
  const [selectedExam, setSelectedExam] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');
  const [marksData, setMarksData] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const profile = useAuthStore((state) => state.profile);
  const isAdmin = profile?.role === 'institute_admin' || profile?.role === 'teacher';

  const { data: exams = [] } = useExams({ status: 'Published' });
  const { data: students = [] } = useStudents();
  const { data: examSubjects = [], isLoading: subjectsLoading } = useExamSubjects(selectedExam, selectedBatch);
  const { data: existingMarks = [], isLoading: marksLoading, refetch } = useMarksByExam(selectedExam, selectedBatch);

  const filteredStudents = students.filter(s => s.batch === selectedBatch);
  const searchedStudents = filteredStudents.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Initialize marks data from existing marks
  useEffect(() => {
    if (existingMarks && existingMarks.length > 0) {
      const data = {};
      existingMarks.forEach(mark => {
        const key = `${mark.student_id}-${mark.exam_subject_id}`;
        data[key] = {
          id: mark.id,
          marks: mark.marks_obtained,
          remarks: mark.remarks || '',
        };
      });
      setMarksData(data);
    } else {
      setMarksData({});
    }
  }, [existingMarks]);

  const handleMarksChange = (studentId, examSubjectId, value) => {
    const key = `${studentId}-${examSubjectId}`;
    setMarksData(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        marks: value,
      },
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updates = [];
      const newRecords = [];

      for (const [key, data] of Object.entries(marksData)) {
        const [studentId, examSubjectId] = key.split('-');
        const marks = parseFloat(data.marks);
        if (isNaN(marks)) continue;

        if (data.id) {
          // Update existing
          updates.push({
            id: data.id,
            updates: { marks_obtained: marks, remarks: data.remarks || '' },
          });
        } else {
          // Create new
          newRecords.push({
            exam_subject_id: examSubjectId,
            student_id: studentId,
            marks_obtained: marks,
            remarks: data.remarks || '',
          });
        }
      }

      // Process updates and new records
      for (const update of updates) {
        await updateStudentMarks.mutateAsync(update);
      }
      for (const record of newRecords) {
        await saveStudentMarks.mutateAsync(record);
      }

      toast.success('Marks saved successfully.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to save marks.');
    } finally {
      setIsSaving(false);
    }
  };

  const saveStudentMarks = useSaveStudentMarks();
  const updateStudentMarks = useUpdateStudentMarks();

  const isLoading = subjectsLoading || marksLoading;

  if (isLoading) {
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
          <h1 className="text-3xl font-bold tracking-tight">Marks Entry</h1>
          <p className="text-muted-foreground">Enter marks for students.</p>
        </div>
        {isAdmin && (
          <Button onClick={handleSave} disabled={isSaving} className="gap-2 shadow-lg shadow-primary/20">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isSaving ? 'Saving...' : 'Save All'}
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="exam">Exam</Label>
          <Select value={selectedExam} onValueChange={setSelectedExam}>
            <SelectTrigger>
              <SelectValue placeholder="Select exam" />
            </SelectTrigger>
            <SelectContent>
              {exams.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {e.exam_name} ({e.academic_session})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="batch">Batch</Label>
          <Select value={selectedBatch} onValueChange={setSelectedBatch}>
            <SelectTrigger>
              <SelectValue placeholder="Select batch" />
            </SelectTrigger>
            <SelectContent>
              {[...new Set(students.map(s => s.batch))].filter(Boolean).map((b) => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Search */}
      {selectedExam && selectedBatch && (
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <span className="text-sm text-muted-foreground">
            {searchedStudents.length} students
          </span>
        </div>
      )}

      {/* Marks Grid */}
      {selectedExam && selectedBatch && examSubjects.length > 0 && searchedStudents.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Marks Entry Grid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    {examSubjects.map((es) => (
                      <TableHead key={es.id} className="text-center">
                        <div className="text-xs">{es.subject?.subject_name}</div>
                        <div className="text-[10px] text-muted-foreground">Max: {es.max_marks}</div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {searchedStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      {examSubjects.map((es) => {
                        const key = `${student.id}-${es.id}`;
                        const value = marksData[key]?.marks || '';
                        return (
                          <TableCell key={es.id} className="text-center">
                            <Input
                              type="number"
                              className="w-20 mx-auto"
                              value={value}
                              onChange={(e) => handleMarksChange(student.id, es.id, e.target.value)}
                              min="0"
                              max={es.max_marks}
                              step="0.01"
                            />
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : selectedExam && selectedBatch && examSubjects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>No subjects assigned to this exam/batch.</p>
          </CardContent>
        </Card>
      ) : selectedExam && selectedBatch && searchedStudents.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>No students found in this batch.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>Select an exam and a batch to start entering marks.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}