import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '../components/ui/table';
import { 
  Plus, Search, Edit, Trash2, Loader2, AlertCircle, RefreshCw 
} from 'lucide-react';
import { useFeeStructures, useCreateFeeStructure, useUpdateFeeStructure, useDeleteFeeStructure } from '../hooks/useFees';
import { useStudents } from '../hooks/useStudents';
import { FeeStructureForm } from '../components/fees/FeeStructureForm';
import { toast } from 'sonner';

export function FeeStructures() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const { data: students = [] } = useStudents();
  const { data: feeStructures = [], isLoading, isError, refetch } = useFeeStructures();
  const createFeeStructure = useCreateFeeStructure();
  const updateFeeStructure = useUpdateFeeStructure();
  const deleteFeeStructure = useDeleteFeeStructure();

  // Get unique batches from students
  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  // Filter fee structures
  const filtered = feeStructures.filter(f => 
    f.fee_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.batch_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.academic_year.includes(searchTerm)
  );

  const handleCreate = async (data) => {
    try {
      await createFeeStructure.mutateAsync(data);
      toast.success('Fee structure created successfully!');
      setIsDialogOpen(false);
    } catch (error) {
      toast.error(error.message || 'Failed to create fee structure.');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await updateFeeStructure.mutateAsync({ id: editingData.id, updates: data });
      toast.success('Fee structure updated successfully!');
      setIsDialogOpen(false);
      setEditingData(null);
    } catch (error) {
      toast.error(error.message || 'Failed to update fee structure.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteFeeStructure.mutateAsync(id);
      toast.success('Fee structure deleted successfully!');
      setDeleteId(null);
    } catch (error) {
      toast.error(error.message || 'Failed to delete fee structure.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load fee structures.</p>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fee Structures</h1>
          <p className="text-muted-foreground">Manage fee structures for different batches.</p>
        </div>
        <Button onClick={() => { setEditingData(null); setIsDialogOpen(true); }} className="gap-2 shadow-lg shadow-primary/20">
          <Plus className="h-4 w-4" /> Add Fee Structure
        </Button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search fee structures..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <span className="text-sm text-muted-foreground">
          {filtered.length} structure{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Fee Structures</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm ? 'No fee structures match your search.' : 'No fee structures created yet.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fee Name</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Academic Year</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((fee) => (
                    <TableRow key={fee.id}>
                      <TableCell className="font-medium">{fee.fee_name}</TableCell>
                      <TableCell>{fee.batch_id}</TableCell>
                      <TableCell>{fee.academic_year}</TableCell>
                      <TableCell className="text-right">₹{fee.total_amount.toLocaleString()}</TableCell>
                      <TableCell>{fee.due_date ? new Date(fee.due_date).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant={fee.is_active ? 'default' : 'secondary'}>
                          {fee.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setEditingData(fee);
                            setIsDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:text-red-700"
                          onClick={() => setDeleteId(fee.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <FeeStructureForm
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditingData(null);
        }}
        onSubmit={editingData ? handleUpdate : handleCreate}
        initialData={editingData}
        isSubmitting={createFeeStructure.isPending || updateFeeStructure.isPending}
        batches={batches}
      />

      {/* Delete Confirmation */}
      {deleteId && (
        <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Fee Structure</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this fee structure? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
              <Button 
                variant="destructive" 
                onClick={() => handleDelete(deleteId)}
                disabled={deleteFeeStructure.isPending}
              >
                {deleteFeeStructure.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Delete'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}