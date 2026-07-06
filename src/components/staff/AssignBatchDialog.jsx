import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Loader2, X } from 'lucide-react';
import { useAssignBatch, useTeacherBatches, useRemoveBatch } from '../../hooks/useStaff';
import { useStudents } from '../../hooks/useStudents';
import { toast } from 'sonner';

export function AssignBatchDialog({ open, onOpenChange, teacherId, teacherName }) {
  const [batchId, setBatchId] = useState('');
  const [subjectId, setSubjectId] = useState('Batch_Assignment');

  const { data: students = [] } = useStudents();
  const { data: batches = [], refetch } = useTeacherBatches(teacherId);
  const assignBatch = useAssignBatch();
  const removeBatch = useRemoveBatch();

  const allBatches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!batchId) {
      toast.error('Please select a batch.');
      return;
    }

    try {
      await assignBatch.mutateAsync({
        teacher_id: teacherId,
        batch_id: batchId,
        subject_id: subjectId,
      });
      toast.success('Batch assigned successfully.');
      setBatchId('');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to assign batch.');
    }
  };

  const handleRemove = async (assignmentId) => {
    try {
      await removeBatch.mutateAsync(assignmentId);
      toast.success('Batch assignment removed.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to remove batch.');
    }
  };

  useEffect(() => {
    if (!open) {
      setBatchId('');
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Assign Batches to {teacherName}</DialogTitle>
          <DialogDescription>
            Add batches that this teacher is responsible for.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleAssign} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="batch">Batch</Label>
            <Select value={batchId} onValueChange={setBatchId}>
              <SelectTrigger>
                <SelectValue placeholder="Select batch" />
              </SelectTrigger>
              <SelectContent>
                {allBatches.map((b) => (
                  <SelectItem key={b} value={b}>{b}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={assignBatch.isPending}>
              {assignBatch.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Assign'}
            </Button>
          </DialogFooter>
        </form>

        {batches.length > 0 && (
          <div className="mt-4">
            <Label>Current Batch Assignments</Label>
            <div className="mt-2 space-y-2">
              {batches.map((batch, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 border rounded">
                  <span className="text-sm">
                    <strong>{batch.batch_id}</strong> – Subjects: {batch.subjects.join(', ')}
                  </span>
                  {/* We don't have the assignment ID easily here – we'd need to fetch from teacher_subjects.
                      For simplicity, we'll skip remove for now, but you can extend. */}
                </div>
              ))}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}