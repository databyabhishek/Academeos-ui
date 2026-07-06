import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '../components/ui/table';
import { 
  Plus, Search, Loader2, AlertCircle, RefreshCw, 
  Users, DollarSign, Eye 
} from 'lucide-react';
import { useStudentFees, usePendingFees, usePaidFees, useAssignFeeToStudent, useAssignFeeToBatch } from '../hooks/useFees';
import { useStudents } from '../hooks/useStudents';
import { useFeeStructures } from '../hooks/useFees';
import { AssignFeeDialog } from '../components/fees/AssignFeeDialog';
import { RecordPaymentDialog } from '../components/fees/RecordPaymentDialog';
import { toast } from 'sonner';

export function StudentFees() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState(null);
  const [isBatchAssign, setIsBatchAssign] = useState(false);

  const { data: students = [] } = useStudents();
  const { data: feeStructures = [] } = useFeeStructures({ isActive: true });
  const { data: studentFees = [], isLoading, isError, refetch } = useStudentFees();
  const { data: pendingFees = [] } = usePendingFees();
  const { data: paidFees = [] } = usePaidFees();
  const assignToStudent = useAssignFeeToStudent();
  const assignToBatch = useAssignFeeToBatch();

  // Get unique batches
  const batches = [...new Set(students.map(s => s.batch))].filter(Boolean);

  // Filter student fees
  const filtered = studentFees.filter(f => {
    const matchesSearch = f.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         f.student?.batch?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || f.payment_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAssignFee = async (data) => {
    try {
      if (isBatchAssign) {
        await assignToBatch.mutateAsync(data);
        toast.success(`Fee assigned to all students in batch successfully!`);
      } else {
        await assignToStudent.mutateAsync(data);
        toast.success('Fee assigned to student successfully!');
      }
      setAssignDialogOpen(false);
    } catch (error) {
      toast.error(error.message || 'Failed to assign fee.');
    }
  };

  const handleRecordPayment = async (data) => {
    try {
      await recordPayment.mutateAsync(data);
      toast.success('Payment recorded successfully!');
      setPaymentDialogOpen(false);
      setSelectedFee(null);
    } catch (error) {
      toast.error(error.message || 'Failed to record payment.');
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'Paid': return 'default';
      case 'Partial': return 'secondary';
      case 'Pending': return 'outline';
      case 'Overdue': return 'destructive';
      default: return 'outline';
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
        <p className="text-red-600 font-medium">Failed to load student fees.</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Student Fees</h1>
          <p className="text-muted-foreground">Manage student fee assignments and payments.</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setIsBatchAssign(false);
              setAssignDialogOpen(true);
            }}
            className="gap-2"
          >
            <Users className="h-4 w-4" /> Assign to Student
          </Button>
          <Button
            onClick={() => {
              setIsBatchAssign(true);
              setAssignDialogOpen(true);
            }}
            className="gap-2 shadow-lg shadow-primary/20"
          >
            <Plus className="h-4 w-4" /> Assign to Batch
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Fees</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{studentFees.length}</div>
            <p className="text-xs text-muted-foreground">Records</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Fees</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingFees.length}</div>
            <p className="text-xs text-muted-foreground">Need payment</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Paid Fees</CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{paidFees.length}</div>
            <p className="text-xs text-muted-foreground">Fully paid</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by student or batch..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Pending">Pending</option>
          <option value="Overdue">Overdue</option>
        </select>
        <span className="text-sm text-muted-foreground self-center">
          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Student Fee Records</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchTerm || statusFilter ? 'No records match your filters.' : 'No student fee records found.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((fee) => (
                    <TableRow key={fee.id}>
                      <TableCell className="font-medium">{fee.student?.name}</TableCell>
                      <TableCell>{fee.student?.batch}</TableCell>
                      <TableCell>{fee.fee_structure?.fee_name}</TableCell>
                      <TableCell className="text-right">₹{fee.total_amount.toLocaleString()}</TableCell>
                      <TableCell className="text-right">₹{fee.amount_paid.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-medium">
                        ₹{fee.balance_amount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(fee.payment_status)}>
                          {fee.payment_status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedFee(fee);
                            setPaymentDialogOpen(true);
                          }}
                          disabled={fee.balance_amount === 0}
                          className={fee.balance_amount === 0 ? 'opacity-50 cursor-not-allowed' : ''}
                        >
                          <Eye className="h-4 w-4" />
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

      {/* Assign Fee Dialog */}
      <AssignFeeDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
        onSubmit={handleAssignFee}
        isSubmitting={assignToStudent.isPending || assignToBatch.isPending}
        isBatchAssign={isBatchAssign}
      />

      {/* Record Payment Dialog */}
      {selectedFee && (
        <RecordPaymentDialog
          open={paymentDialogOpen}
          onOpenChange={(open) => {
            setPaymentDialogOpen(open);
            if (!open) setSelectedFee(null);
          }}
          onSubmit={handleRecordPayment}
          isSubmitting={recordPayment.isPending}
          studentFeeId={selectedFee.id}
          studentName={selectedFee.student?.name}
          feeName={selectedFee.fee_structure?.fee_name}
          balanceAmount={selectedFee.balance_amount}
          totalAmount={selectedFee.total_amount}
        />
      )}
    </div>
  );
}