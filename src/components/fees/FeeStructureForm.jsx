import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Loader2 } from 'lucide-react';

export function FeeStructureForm({ open, onOpenChange, onSubmit, initialData, isSubmitting, batches }) {
  const [formData, setFormData] = useState({
    academic_year: '',
    batch_id: '',
    fee_name: '',
    total_amount: '',
    due_date: '',
    late_fee: '0',
    is_active: true,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        academic_year: initialData.academic_year || '',
        batch_id: initialData.batch_id || '',
        fee_name: initialData.fee_name || '',
        total_amount: String(initialData.total_amount || ''),
        due_date: initialData.due_date || '',
        late_fee: String(initialData.late_fee || '0'),
        is_active: initialData.is_active !== undefined ? initialData.is_active : true,
      });
    } else {
      setFormData({
        academic_year: '',
        batch_id: '',
        fee_name: '',
        total_amount: '',
        due_date: '',
        late_fee: '0',
        is_active: true,
      });
    }
  }, [initialData, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      total_amount: parseFloat(formData.total_amount),
      late_fee: parseFloat(formData.late_fee) || 0,
      due_date: formData.due_date || null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit Fee Structure' : 'Create Fee Structure'}</DialogTitle>
          <DialogDescription>
            {initialData ? 'Update the fee structure details.' : 'Define a new fee structure for a batch.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="academic_year">Academic Year</Label>
                <Input
                  id="academic_year"
                  placeholder="e.g., 2024-2025"
                  value={formData.academic_year}
                  onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="batch_id">Batch</Label>
                <Select
                  value={formData.batch_id}
                  onValueChange={(val) => setFormData({ ...formData, batch_id: val })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch} value={batch}>
                        {batch}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fee_name">Fee Name</Label>
              <Input
                id="fee_name"
                placeholder="e.g., Tuition Fee, Lab Fee"
                value={formData.fee_name}
                onChange={(e) => setFormData({ ...formData, fee_name: e.target.value })}
                required
              />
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
                <Label htmlFor="late_fee">Late Fee (₹)</Label>
                <Input
                  id="late_fee"
                  type="number"
                  placeholder="500"
                  value={formData.late_fee}
                  onChange={(e) => setFormData({ ...formData, late_fee: e.target.value })}
                  min="0"
                  step="0.01"
                />
              </div>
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
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                initialData ? 'Update' : 'Create'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}