import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Loader2, AlertCircle, RefreshCw, Plus, Trash2 } from 'lucide-react';
import { useExam, useExamSubjects, useAssignSubjectToExam, useRemoveExamSubject } from '../hooks/useExams';
import { useSubjects } from '../hooks/useExams';
import { useStudents } from '../hooks/useStudents';
import { useAuthStore } from '../store/authStore';
import { toast } from 'sonner';
import { AssignSubjectDialog } from '../components/exams/AssignSubjectDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

export function ExamSubjectAssignment() {
  const { examId } = useParams();
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [removeId, setRemoveId] = useState(null);

  const profile = useAuthStore((state) => state.profile);
  const isAdmin = profile?.role === 'institute_admin';

  const { data: exam, isLoading: examLoading } = useExam(examId);
  const { data: examSubjects = [], isLoading: subjectsLoading, refetch } = useExamSubjects(examId);
  const { data: subjects = [] } = useSubjects();
  const { data: students = [] } = useStudents();
  const removeExamSubject = useRemoveExamSubject();

  const isLoading = examLoading || subjectsLoading;

  const handleRemove = async () => {
    if (!removeId) return;
    try {
      await removeExamSubject.mutateAsync(removeId);
      toast.success('Subject removed from exam.');
      setRemoveId(null);
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to remove subject.');
    }
  };

  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold">Exam not found</h2>
        <p className="text-muted-foreground">The exam you're looking for does not exist.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exam Subjects</h1>
          <p className="text-muted-foreground">
            {exam.exam_name} - {exam.exam_type} ({exam.academic_session})
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setIsAssignDialogOpen(true)} className="gap-2 shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4" /> Assign Subject
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assigned Subjects</CardTitle>
        </CardHeader>
        <CardContent>
          {examSubjects.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No subjects assigned to this exam yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Teacher</TableHead>
                    <TableHead className="text-right">Max Marks</TableHead>
                    <TableHead className="text-right">Passing Marks</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {examSubjects.map((es) => (
                    <TableRow key={es.id}>
                      <TableCell className="font-medium">{es.subject?.subject_name}</TableCell>
                      <TableCell>{es.batch_id}</TableCell>
                      <TableCell>{es.teacher?.full_name || 'Unassigned'}</TableCell>
                      <TableCell className="text-right">{es.max_marks}</TableCell>
                      <TableCell className="text-right">{es.passing_marks}</TableCell>
                      <TableCell className="text-right">
                        {isAdmin && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-700"
                            onClick={() => setRemoveId(es.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign Dialog */}
      <AssignSubjectDialog
        open={isAssignDialogOpen}
        onOpenChange={setIsAssignDialogOpen}
        examId={examId}
        examName={exam.exam_name}
        subjects={subjects}
        batches={batches}
        onSuccess={() => refetch()}
      />

      {/* Remove Confirmation */}
      <Dialog open={!!removeId} onOpenChange={() => setRemoveId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Subject</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove this subject from the exam? This will also delete all marks entered for this subject.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoveId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleRemove} disabled={removeExamSubject.isPending}>
              {removeExamSubject.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Remove'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}