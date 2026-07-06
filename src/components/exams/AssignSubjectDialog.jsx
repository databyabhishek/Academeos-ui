import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Input } from '../ui/input';
import { Loader2 } from 'lucide-react';
import { useAssignSubjectToExam } from '../../hooks/useExams';
import { toast } from 'sonner';

export function AssignSubjectDialog({ open, onOpenChange, examId, examName, subjects, batches, onSuccess }) {
  const [formData, setFormData] = useState({
    subject_id: '',
    batch_id: '',
    teacher_id: '',
    max_marks: '',
    passing_marks: '',
  });

  const assignSubject = useAssignSubjectToExam();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await assignSubject.mutateAsync({
        exam_id: examId,
        ...formData,
        max_marks: parseFloat(formData.max_marks),
        passing_marks: parseFloat(formData.passing_marks),
      });
      toast.success('Subject assigned successfully.');
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error(error.message || 'Failed to assign subject.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Subject to {examName}</DialogTitle>
          <DialogDescription>
            Select a subject, batch, and set marks configuration.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subject_id">Subject *</Label>
              <Select
                value={formData.subject_id}
                onValueChange={(val) => setFormData({ ...formData, subject_id: val })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.subject_name} ({s.subject_code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="batch_id">Batch *</Label>
              <Select
                value={formData.batch_id}
                onValueChange={(val) => setFormData({ ...formData, batch_id: val })}
                required
              >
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
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="max_marks">Max Marks *</Label>
                <Input
                  id="max_marks"
                  type="number"
                  placeholder="100"
                  value={formData.max_marks}
                  onChange={(e) => setFormData({ ...formData, max_marks: e.target.value })}
                  required
                  min="1"
                  step="0.01"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="passing_marks">Passing Marks *</Label>
                <Input
                  id="passing_marks"
                  type="number"
                  placeholder="40"
                  value={formData.passing_marks}
                  onChange={(e) => setFormData({ ...formData, passing_marks: e.target.value })}
                  required
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={assignSubject.isPending}>
              {assignSubject.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Assign'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}