import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Search, Loader2, AlertCircle, RefreshCw, Plus, Edit, Trash2, MoreHorizontal, CheckCircle, Archive } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { useExams, useDeleteExam, usePublishExam, useArchiveExam } from '../hooks/useExams';
import { useAuthStore } from '../store/authStore';
import { toast } from 'sonner';
import { AddExamDialog } from '../components/exams/AddExamDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

export function ExamManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const profile = useAuthStore((state) => state.profile);
  const isAdmin = profile?.role === 'institute_admin';

  const { data: exams = [], isLoading, isError, refetch } = useExams({
    search: searchTerm,
    status: statusFilter || undefined,
  });
  const deleteExam = useDeleteExam();
  const publishExam = usePublishExam();
  const archiveExam = useArchiveExam();

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteExam.mutateAsync(deleteId);
      toast.success('Exam deleted successfully.');
      setDeleteId(null);
    } catch (error) {
      toast.error(error.message || 'Failed to delete exam.');
    }
  };

  const handlePublish = async (id) => {
    try {
      await publishExam.mutateAsync(id);
      toast.success('Exam published successfully.');
    } catch (error) {
      toast.error(error.message || 'Failed to publish exam.');
    }
  };

  const handleArchive = async (id) => {
    try {
      await archiveExam.mutateAsync(id);
      toast.success('Exam archived successfully.');
    } catch (error) {
      toast.error(error.message || 'Failed to archive exam.');
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      Draft: 'secondary',
      Published: 'default',
      Ongoing: 'outline',
      Completed: 'default',
      Cancelled: 'destructive',
    };
    return variants[status] || 'secondary';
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
        <p className="text-red-600 font-medium">Failed to load exams.</p>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exam Management</h1>
          <p className="text-muted-foreground">Create and manage examinations.</p>
        </div>
        {isAdmin && (
          <Button onClick={() => { setEditingExam(null); setIsAddDialogOpen(true); }} className="gap-2 shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4" /> Create Exam
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search exams..."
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
          <option value="Draft">Draft</option>
          <option value="Published">Published</option>
          <option value="Ongoing">Ongoing</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <span className="text-sm text-muted-foreground self-center">{exams.length} exams</span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Exams</CardTitle>
        </CardHeader>
        <CardContent>
          {exams.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No exams found. Create your first exam.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Exam Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Session</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exams.map((exam) => (
                    <TableRow key={exam.id}>
                      <TableCell className="font-medium">{exam.exam_name}</TableCell>
                      <TableCell>{exam.exam_type}</TableCell>
                      <TableCell>{exam.academic_session}</TableCell>
                      <TableCell>{new Date(exam.start_date).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(exam.end_date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadge(exam.status)}>{exam.status}</Badge>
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
                            {isAdmin && (
                              <>
                                <DropdownMenuItem onClick={() => {
                                  setEditingExam(exam);
                                  setIsAddDialogOpen(true);
                                }}>
                                  <Edit className="mr-2 h-4 w-4" /> Edit
                                </DropdownMenuItem>
                                {exam.status === 'Draft' && (
                                  <DropdownMenuItem onClick={() => handlePublish(exam.id)}>
                                    <CheckCircle className="mr-2 h-4 w-4" /> Publish
                                  </DropdownMenuItem>
                                )}
                                {exam.status === 'Published' && (
                                  <DropdownMenuItem onClick={() => handleArchive(exam.id)}>
                                    <Archive className="mr-2 h-4 w-4" /> Archive
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => setDeleteId(exam.id)} className="text-red-600">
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

      {/* Add/Edit Dialog */}
      <AddExamDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        initialData={editingExam}
        onSuccess={() => {
          refetch();
          setEditingExam(null);
        }}
      />

      {/* Delete Confirmation */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Exam</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this exam? This will also remove all associated data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteExam.isPending}>
              {deleteExam.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}