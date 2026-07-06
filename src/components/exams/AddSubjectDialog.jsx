import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Loader2 } from 'lucide-react';
import { useCreateSubject, useUpdateSubject } from '../../hooks/useExams';
import { toast } from 'sonner';

export function AddSubjectDialog({ open, onOpenChange, initialData, onSuccess }) {
  const [formData, setFormData] = useState({
    subject_code: '',
    subject_name: '',
    description: '',
  });

  const createSubject = useCreateSubject();
  const updateSubject = useUpdateSubject();
  const isEditing = !!initialData;

  useEffect(() => {
    if (initialData) {
      setFormData({
        subject_code: initialData.subject_code || '',
        subject_name: initialData.subject_name || '',
        description: initialData.description || '',
      });
    } else {
      setFormData({
        subject_code: '',
        subject_name: '',
        description: '',
      });
    }
  }, [initialData, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await updateSubject.mutateAsync({
          id: initialData.id,
          updates: formData,
        });
        toast.success('Subject updated successfully.');
      } else {
        await createSubject.mutateAsync(formData);
        toast.success('Subject created successfully.');
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error(error.message || 'Failed to save subject.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Subject' : 'Add New Subject'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'Update the subject details.' : 'Enter the details for the new subject.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subject_code">Subject Code *</Label>
              <Input
                id="subject_code"
                placeholder="e.g., MATH101"
                value={formData.subject_code}
                onChange={(e) => setFormData({ ...formData, subject_code: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject_name">Subject Name *</Label>
              <Input
                id="subject_name"
                placeholder="e.g., Mathematics"
                value={formData.subject_name}
                onChange={(e) => setFormData({ ...formData, subject_name: e.target.value })}
                required
              />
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
            <Button type="submit" disabled={createSubject.isPending || updateSubject.isPending}>
              {(createSubject.isPending || updateSubject.isPending) ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                isEditing ? 'Update' : 'Create'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}