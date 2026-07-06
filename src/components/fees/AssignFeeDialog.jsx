import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Loader2, Users } from 'lucide-react';
import { useStudents } from '../../hooks/useStudents';
import { useFeeStructures } from '../../hooks/useFees';

export function AssignFeeDialog({ open, onOpenChange, onSubmit, isSubmitting, isBatchAssign = false }) {
  const [formData, setFormData] = useState({
    student_id: '',
    fee_structure_id: '',
    total_amount: '',
    due_date: '',
  });

  const { data: students = [] } = useStudents();
  const { data: feeStructures = [] } = useFeeStructures({ isActive: true });

  useEffect(() => {
    if (!open) {
      setFormData({
        student_id: '',
        fee_structure_id: '',
        total_amount: '',
        due_date: '',
      });
    }
  }, [open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      total_amount: parseFloat(formData.total_amount),
      due_date: formData.due_date || null,
    });
  };

  // Get unique batches for batch assignment
  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>{isBatchAssign ? 'Assign Fee to Batch' : 'Assign Fee to Student'}</DialogTitle>
          <DialogDescription>
            {isBatchAssign 
              ? 'Assign this fee structure to all students in a batch.' 
              : 'Select a student and fee structure to assign.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            {isBatchAssign ? (
              <div className="space-y-2">
                <Label>Select Batch</Label>
                <Select
                  value={formData.batch_id}
                  onValueChange={(val) => setFormData({ ...formData, batch_id: val })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a batch..." />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch} value={batch}>
                        {batch} ({students.filter(s => s.batch === batch).length} students)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Select Student</Label>
                <Select
                  value={formData.student_id}
                  onValueChange={(val) => setFormData({ ...formData, student_id: val })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a student..." />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.name} - {student.batch}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Fee Structure</Label>
              <Select
                value={formData.fee_structure_id}
                onValueChange={(val) => {
                  const selected = feeStructures.find(f => f.id === val);
                  setFormData({
                    ...formData,
                    fee_structure_id: val,
                    total_amount: selected ? String(selected.total_amount) : '',
                    due_date: selected?.due_date || '',
                  });
                }}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select fee structure..." />
                </SelectTrigger>
                <SelectContent>
                  {feeStructures.map((fee) => (
                    <SelectItem key={fee.id} value={fee.id}>
                      {fee.fee_name} - ₹{fee.total_amount} ({fee.batch_id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="total_amount">Total Amount (₹)</Label>
                <Input
                  id="total_amount"
                  type="number"
                  placeholder="15000"
                  value={formData.total_amount}
                  onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })}
                  required
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="due_date">Due Date</Label>
                <Input
                  id="due_date"
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Assigning...
                </>
              ) : (
                <>
                  <Users className="h-4 w-4 mr-2" />
                  Assign
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}