import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  Search,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Loader2,
  AlertCircle,
  RefreshCw,
  Plus,
  BookOpen,
  Layers,
} from 'lucide-react';
import { useTeachers, useDeleteTeacher } from '../hooks/useStaff';
import { useAuthStore } from '../store/authStore';
import { toast } from 'sonner';
import { AddTeacherDialog } from '../components/staff/AddTeacherDialog';
import { AssignSubjectDialog } from '../components/staff/AssignSubjectDialog';
import { AssignBatchDialog } from '../components/staff/AssignBatchDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

const ITEMS_PER_PAGE = 10;

export function TeacherList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [designationFilter, setDesignationFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAssignSubjectOpen, setIsAssignSubjectOpen] = useState(false);
  const [isAssignBatchOpen, setIsAssignBatchOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const profile = useAuthStore((state) => state.profile);
  const isAdmin = profile?.role === 'institute_admin';

  // Query teachers
  const { data: teachers = [], isLoading, isError, refetch } = useTeachers({
    search: searchTerm,
    designation: designationFilter,
    employmentStatus: statusFilter,
  });
  const deleteTeacher = useDeleteTeacher();

  // Refetch when dialog closes
  useEffect(() => {
    if (!isAddDialogOpen) {
      refetch();
    }
  }, [isAddDialogOpen, refetch]);

  // Filter and paginate
  const filtered = teachers || [];
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteTeacher.mutateAsync(deleteId);
      toast.success('Teacher deleted successfully.');
      setDeleteId(null);
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to delete teacher.');
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      Active: 'default',
      Inactive: 'secondary',
      'On Leave': 'outline',
      Terminated: 'destructive',
    };
    return variants[status] || 'default';
  };

  const getDesignationBadge = (designation) => {
    const variants = {
      Principal: 'default',
      Director: 'default',
      Teacher: 'secondary',
      Accountant: 'outline',
      Admin: 'outline',
      Support: 'outline',
      Other: 'outline',
    };
    return variants[designation] || 'outline';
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
        <p className="text-red-600 font-medium">Failed to load teachers.</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Teachers</h1>
          <p className="text-muted-foreground">Manage teaching staff and assignments.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2 shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4" /> Add Teacher
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, code, or email..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={designationFilter} onValueChange={setDesignationFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Designations" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            <SelectItem value="Principal">Principal</SelectItem>
            <SelectItem value="Director">Director</SelectItem>
            <SelectItem value="Teacher">Teacher</SelectItem>
            <SelectItem value="Accountant">Accountant</SelectItem>
            <SelectItem value="Admin">Admin</SelectItem>
            <SelectItem value="Support">Support</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
            <SelectItem value="On Leave">On Leave</SelectItem>
            <SelectItem value="Terminated">Terminated</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground self-center">
          {filtered.length} teacher{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Teacher List</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No teachers found matching your criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Photo</TableHead>
                    <TableHead>Employee Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Designation</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.map((teacher) => (
                    <TableRow key={teacher.id}>
                      <TableCell>
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={teacher.profile_photo} alt={teacher.full_name} />
                          <AvatarFallback>{teacher.full_name?.charAt(0) || 'T'}</AvatarFallback>
                        </Avatar>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{teacher.employee_code}</TableCell>
                      <TableCell className="font-medium">{teacher.full_name}</TableCell>
                      <TableCell>
                        <Badge variant={getDesignationBadge(teacher.designation)}>
                          {teacher.designation}
                        </Badge>
                      </TableCell>
                      <TableCell>{teacher.phone || '-'}</TableCell>
                      <TableCell className="max-w-[150px] truncate">{teacher.email}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadge(teacher.employment_status)}>
                          {teacher.employment_status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                              <Link to={`/teachers/${teacher.id}`}>
                                <Eye className="mr-2 h-4 w-4" /> View Profile
                              </Link>
                            </DropdownMenuItem>
                            {isAdmin && (
                              <>
                                <DropdownMenuItem onClick={() => {
                                  setSelectedTeacher(teacher);
                                  setIsAssignSubjectOpen(true);
                                }}>
                                  <BookOpen className="mr-2 h-4 w-4" /> Assign Subjects
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => {
                                  setSelectedTeacher(teacher);
                                  setIsAssignBatchOpen(true);
                                }}>
                                  <Layers className="mr-2 h-4 w-4" /> Assign Batches
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => setDeleteId(teacher.id)} className="text-red-600">
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {filtered.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Dialogs */}
      <AddTeacherDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      />

      {selectedTeacher && (
        <>
          <AssignSubjectDialog
            open={isAssignSubjectOpen}
            onOpenChange={setIsAssignSubjectOpen}
            teacherId={selectedTeacher.id}
            teacherName={selectedTeacher.full_name}
          />
          <AssignBatchDialog
            open={isAssignBatchOpen}
            onOpenChange={setIsAssignBatchOpen}
            teacherId={selectedTeacher.id}
            teacherName={selectedTeacher.full_name}
          />
        </>
      )}

      {/* Delete Confirmation */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Teacher</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this teacher? This action cannot be undone.
              Any subject assignments will also be removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteTeacher.isPending}
            >
              {deleteTeacher.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}