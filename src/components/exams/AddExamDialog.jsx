import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Loader2 } from 'lucide-react';
import { useCreateExam, useUpdateExam } from '../../hooks/useExams';
import { toast } from 'sonner';

export function AddExamDialog({ open, onOpenChange, initialData, onSuccess }) {
  const [formData, setFormData] = useState({
    exam_name: '',
    exam_type: '',
    academic_session: '',
    start_date: '',
    end_date: '',
    status: 'Draft',
    description: '',
  });

  const createExam = useCreateExam();
  const updateExam = useUpdateExam();
  const isEditing = !!initialData;

  useEffect(() => {
    if (initialData) {
      setFormData({
        exam_name: initialData.exam_name || '',
        exam_type: initialData.exam_type || '',
        academic_session: initialData.academic_session || '',
        start_date: initialData.start_date || '',
        end_date: initialData.end_date || '',
        status: initialData.status || 'Draft',
        description: initialData.description || '',
      });
    } else {
      setFormData({
        exam_name: '',
        exam_type: '',
        academic_session: '',
        start_date: '',
        end_date: '',
        status: 'Draft',
        description: '',
      });
    }
  }, [initialData, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await updateExam.mutateAsync({
          id: initialData.id,
          updates: formData,
        });
        toast.success('Exam updated successfully.');
      } else {
        await createExam.mutateAsync(formData);
        toast.success('Exam created successfully.');
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error(error.message || 'Failed to save exam.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Exam' : 'Create New Exam'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update the exam details.' : 'Enter the details for the new examination.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="exam_name">Exam Name *</Label>
                <Input
                  id="exam_name"
                  placeholder="e.g., Mid-Term Examination"
                  value={formData.exam_name}
                  onChange={(e) => setFormData({ ...formData, exam_name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="exam_type">Exam Type *</Label>
                <Select
                  value={formData.exam_type}
                  onValueChange={(val) => setFormData({ ...formData, exam_type: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mid-Term">Mid-Term</SelectItem>
                    <SelectItem value="Final">Final</SelectItem>
                    <SelectItem value="Quarterly">Quarterly</SelectItem>
                    <SelectItem value="Half-Yearly">Half-Yearly</SelectItem>
                    <SelectItem value="Annual">Annual</SelectItem>
                    <SelectItem value="Weekly Test">Weekly Test</SelectItem>
                    <SelectItem value="Unit Test">Unit Test</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="academic_session">Academic Session *</Label>
              <Input
                id="academic_session"
                placeholder="e.g., 2024-2025"
                value={formData.academic_session}
                onChange={(e) => setFormData({ ...formData, academic_session: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date *</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">End Date *</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="Optional description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createExam.isPending || updateExam.isPending}>
              {(createExam.isPending || updateExam.isPending) ? <Loader2 className="h-4 w-4 animate-spin" /> : isEditing ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}