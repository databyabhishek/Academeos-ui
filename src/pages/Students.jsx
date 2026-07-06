import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';  // ← ADDED
import { Plus, FileText, Eye, Loader2, AlertCircle } from 'lucide-react';
import { useStudents, useCreateStudent } from '../hooks/useStudents';
import { useAuthStore } from '../store/authStore';
import { PageHeader } from '../components/ui/PageHeader';
import { PageContainer } from '../components/ui/PageContainer';
import { FilterBar } from '../components/ui/FilterBar';
import { DataTable } from '../components/ui/DataTable';

export function Students() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [newStudent, setNewStudent] = useState({
    name: '',
    batch: '',
    fee_paid: '',
    total_fee: '',
    guardian_phone: '',
  });

  const profile = useAuthStore((state) => state.profile);
  const { data: students = [], isLoading, isError, error } = useStudents(searchTerm);
  const createStudent = useCreateStudent();

  const isAuthenticated = !!profile;

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!profile?.tenant_id) {
      setErrorMessage('Your account is not associated with an institute. Please contact support.');
      return;
    }

    try {
      const studentData = {
        name: newStudent.name.trim(),
        batch: newStudent.batch,
        fee_paid: parseFloat(newStudent.fee_paid) || 0,
        total_fee: parseFloat(newStudent.total_fee) || 0,
        guardian_phone: newStudent.guardian_phone.trim(),
      };

      await createStudent.mutateAsync(studentData);

      setIsDialogOpen(false);
      setNewStudent({ name: '', batch: '', fee_paid: '', total_fee: '', guardian_phone: '' });
      setErrorMessage('');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to add student. Please try again.');
    }
  };

  // Table columns configuration
  const columns = [
    { key: 'id', label: 'ID', render: (row) => row.id.slice(0, 8) },
    { key: 'admission_no', label: 'Admission No', render: (row) => row.admission_no || 'N/A' },
    { key: 'name', label: 'Name', className: 'font-medium' },
    { key: 'batch', label: 'Batch' },
    {
      key: 'fee_status',
      label: 'Fee Status',
      render: (row) => {
        const status = row.fee_status || (row.fee_paid >= row.total_fee ? 'Paid' : row.fee_paid > 0 ? 'Partial' : 'Default');
        const variant = status === 'Paid' ? 'default' : status === 'Partial' ? 'secondary' : 'destructive';
        return <Badge variant={variant}>{status}</Badge>;
      }
    },
    {
      key: 'attendance',
      label: 'Attendance',
      render: (row) => `${row.attendance || 0}%`
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon"><FileText className="h-4 w-4" /></Button>
        </div>
      )
    },
  ];

  // Loading state
  if (isLoading) {
    return (
      <PageContainer>
        <PageHeader title="Students" description="Manage all enrolled students." />
        <DataTable columns={columns} data={[]} isLoading={true} />
      </PageContainer>
    );
  }

  // Error state
  if (isError) {
    return (
      <PageContainer>
        <PageHeader title="Students" description="Manage all enrolled students." />
        <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-lg border border-red-200">
          <AlertCircle className="h-5 w-5" />
          <span>Error loading students: {error?.message}</span>
        </div>
      </PageContainer>
    );
  }

  // Empty state
  if (students.length === 0 && !searchTerm) {
    return (
      <PageContainer>
        <PageHeader
          title="Students"
          description="Manage all enrolled students."
          actions={
            isAuthenticated && (
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 shadow-lg shadow-primary/20">
                    <Plus className="h-4 w-4" /> Add Student
                  </Button>
                </DialogTrigger>
                {/* Dialog content (same as below) */}
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Add New Student</DialogTitle>
                    <DialogDescription>
                      Fill in the details to enroll a new student.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleAddStudent}>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input
                            id="name"
                            placeholder="Rahul Sharma"
                            value={newStudent.name}
                            onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="batch">Batch</Label>
                          <Select
                            value={newStudent.batch}
                            onValueChange={(val) => setNewStudent({ ...newStudent, batch: val })}
                            required
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select batch" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Math - Class 10">Math - Class 10</SelectItem>
                              <SelectItem value="Science - Class 9">Science - Class 9</SelectItem>
                              <SelectItem value="English - Class 8">English - Class 8</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="totalFee">Total Fee (₹)</Label>
                          <Input
                            id="totalFee"
                            type="number"
                            placeholder="15000"
                            value={newStudent.total_fee}
                            onChange={(e) => setNewStudent({ ...newStudent, total_fee: e.target.value })}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="feePaid">Fee Paid (₹)</Label>
                          <Input
                            id="feePaid"
                            type="number"
                            placeholder="5000"
                            value={newStudent.fee_paid}
                            onChange={(e) => setNewStudent({ ...newStudent, fee_paid: e.target.value })}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="guardianPhone">Guardian Phone</Label>
                        <Input
                          id="guardianPhone"
                          placeholder="+91 98765 43210"
                          value={newStudent.guardian_phone}
                          onChange={(e) => setNewStudent({ ...newStudent, guardian_phone: e.target.value })}
                        />
                      </div>
                      {errorMessage && (
                        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-200">
                          <AlertCircle className="h-4 w-4" />
                          <span>{errorMessage}</span>
                        </div>
                      )}
                    </div>
                    <DialogFooter>
                      <Button type="submit" disabled={createStudent.isPending}>
                        {createStudent.isPending ? 'Adding...' : 'Enroll Student'}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            )
          }
        />
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg font-medium">No students yet</p>
          <p className="text-sm">Add your first student to get started.</p>
        </div>
      </PageContainer>
    );
  }

  // Main render with data
  return (
    <PageContainer>
      <PageHeader
        title="Students"
        description="Manage all enrolled students."
        actions={
          isAuthenticated && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 shadow-lg shadow-primary/20">
                  <Plus className="h-4 w-4" /> Add Student
                </Button>
              </DialogTrigger>
              {/* Dialog content (same as above) */}
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Add New Student</DialogTitle>
                  <DialogDescription>
                    Fill in the details to enroll a new student.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddStudent}>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          placeholder="Rahul Sharma"
                          value={newStudent.name}
                          onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="batch">Batch</Label>
                        <Select
                          value={newStudent.batch}
                          onValueChange={(val) => setNewStudent({ ...newStudent, batch: val })}
                          required
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select batch" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Math - Class 10">Math - Class 10</SelectItem>
                            <SelectItem value="Science - Class 9">Science - Class 9</SelectItem>
                            <SelectItem value="English - Class 8">English - Class 8</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="totalFee">Total Fee (₹)</Label>
                        <Input
                          id="totalFee"
                          type="number"
                          placeholder="15000"
                          value={newStudent.total_fee}
                          onChange={(e) => setNewStudent({ ...newStudent, total_fee: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="feePaid">Fee Paid (₹)</Label>
                        <Input
                          id="feePaid"
                          type="number"
                          placeholder="5000"
                          value={newStudent.fee_paid}
                          onChange={(e) => setNewStudent({ ...newStudent, fee_paid: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="guardianPhone">Guardian Phone</Label>
                      <Input
                        id="guardianPhone"
                        placeholder="+91 98765 43210"
                        value={newStudent.guardian_phone}
                        onChange={(e) => setNewStudent({ ...newStudent, guardian_phone: e.target.value })}
                      />
                    </div>
                    {errorMessage && (
                      <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-2 rounded border border-red-200">
                        <AlertCircle className="h-4 w-4" />
                        <span>{errorMessage}</span>
                      </div>
                    )}
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={createStudent.isPending}>
                      {createStudent.isPending ? 'Adding...' : 'Enroll Student'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )
        }
      />

      <FilterBar
        searchPlaceholder="Search by name..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        onReset={() => setSearchTerm('')}
      />

      <DataTable
        columns={columns}
        data={students}
        isLoading={false} // already handled
        emptyMessage="No students found."
      />

      {/* Document Management placeholder */}
      <Card className="border-dashed border-2">
        <CardHeader>
          <CardTitle className="text-sm">📄 Document Management (Mock)</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Upload Aadhaar, Marksheets, ID proofs for each student/staff. (UI ready – backend integration pending)
        </CardContent>
      </Card>
    </PageContainer>
  );
}