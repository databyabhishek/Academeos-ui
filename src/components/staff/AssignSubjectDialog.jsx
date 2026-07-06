import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Loader2, X } from 'lucide-react';
import { useAssignSubject, useTeacherSubjects, useRemoveSubject } from '../../hooks/useStaff';
import { useStudents } from '../../hooks/useStudents';
import { toast } from 'sonner';

export function AssignSubjectDialog({ open, onOpenChange, teacherId, teacherName }) {
  const [subjectId, setSubjectId] = useState('');
  const [batchId, setBatchId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: students = [] } = useStudents();
  const { data: existingAssignments = [], refetch } = useTeacherSubjects(teacherId);
  const assignSubject = useAssignSubject();
  const removeSubject = useRemoveSubject();

  // Get unique batches from students
  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!subjectId || !batchId) {
      toast.error('Please select both subject and batch.');
      return;
    }

    try {
      await assignSubject.mutateAsync({
        teacher_id: teacherId,
        subject_id: subjectId,
        batch_id: batchId,
      });
      toast.success('Subject assigned successfully.');
      setSubjectId('');
      setBatchId('');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to assign subject.');
    }
  };

  const handleRemove = async (assignmentId) => {
    try {
      await removeSubject.mutateAsync(assignmentId);
      toast.success('Assignment removed.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to remove assignment.');
    }
  };

  useEffect(() => {
    if (!open) {
      setSubjectId('');
      setBatchId('');
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Assign Subjects to {teacherName}</DialogTitle>
          <DialogDescription>
            Add subject-batch combinations for this teacher.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleAssign} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                placeholder="e.g., Mathematics"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="batch">Batch</Label>
              <Select value={batchId} onValueChange={setBatchId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select batch" />
                </SelectTrigger>
                <SelectContent>
                  {batches.map((b) => (
                    <SelectItem key={b} value={b}>{b}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={assignSubject.isPending}>
              {assignSubject.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Assign'
              )}
            </Button>
          </DialogFooter>
        </form>

        {existingAssignments.length > 0 && (
          <div className="mt-4">
            <Label>Current Assignments</Label>
            <div className="mt-2 space-y-2">
              {existingAssignments.map((ass) => (
                <div key={ass.id} className="flex items-center justify-between p-2 border rounded">
                  <span className="text-sm">
                    <strong>{ass.subject_id}</strong> – {ass.batch_id}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-red-500"
                    onClick={() => handleRemove(ass.id)}
                    disabled={removeSubject.isPending}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}