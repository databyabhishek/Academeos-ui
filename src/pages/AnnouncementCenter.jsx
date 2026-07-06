import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../components/ui/dropdown-menu';
import { Search, MoreHorizontal, Edit, Trash2, Loader2, AlertCircle, RefreshCw, Plus, Eye, CheckCircle, Clock } from 'lucide-react';
import { useAnnouncements, useDeleteAnnouncement, usePublishAnnouncement } from '../hooks/useAnnouncements';
import { useAuthStore } from '../store/authStore';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { AnnouncementDialog } from '../components/communication/AnnouncementDialog';

export function AnnouncementCenter() {
  const profile = useAuthStore((state) => state.profile);
  const isAdmin = profile?.role === 'institute_admin' || profile?.role === 'super_admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);

  const { data: announcements = [], isLoading, isError, refetch } = useAnnouncements({
    search: searchTerm,
    is_published: statusFilter === '' ? undefined : statusFilter === 'published',
    type: typeFilter,
  });

  const deleteAnnouncement = useDeleteAnnouncement();
  const publishAnnouncement = usePublishAnnouncement();

  const handleDelete = async (id) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await deleteAnnouncement.mutateAsync(id);
      toast.success('Announcement deleted.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to delete.');
    }
  };

  const handlePublish = async (id) => {
    try {
      await publishAnnouncement.mutateAsync(id);
      toast.success('Announcement published.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to publish.');
    }
  };

  if (!isAdmin) return <p className="text-red-500">Access Denied</p>;

  if (isLoading) return <div className="flex items-center justify-center h-96"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load announcements.</p>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  const filtered = announcements.filter(a => a.title.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Announcements</h1>
          <p className="text-muted-foreground">Create and manage institute announcements.</p>
        </div>
        <Button onClick={() => { setEditingAnnouncement(null); setIsDialogOpen(true); }} className="gap-2 shadow-lg shadow-primary/20">
          <Plus className="h-4 w-4" /> New Announcement
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search announcements..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue placeholder="All Types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            <SelectItem value="General">General</SelectItem>
            <SelectItem value="Academic">Academic</SelectItem>
            <SelectItem value="Exam">Exam</SelectItem>
            <SelectItem value="Event">Event</SelectItem>
            <SelectItem value="Holiday">Holiday</SelectItem>
            <SelectItem value="Emergency">Emergency</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground self-center">{filtered.length} announcements</span>
      </div>

      <Card>
        <CardHeader><CardTitle>All Announcements</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Published</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow><TableCell colSpan="7" className="text-center py-8 text-muted-foreground">No announcements found.</TableCell></TableRow>
                ) : (
                  filtered.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-medium">{a.title}</TableCell>
                      <TableCell>{a.announcement_type}</TableCell>
                      <TableCell>{a.target_audience}</TableCell>
                      <TableCell>
                        <Badge variant={a.priority === 'urgent' ? 'destructive' : a.priority === 'high' ? 'default' : 'secondary'}>
                          {a.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {a.is_published ? <Badge variant="default">Published</Badge> : <Badge variant="secondary">Draft</Badge>}
                      </TableCell>
                      <TableCell>{a.published_at ? format(new Date(a.published_at), 'dd MMM yyyy') : '-'}</TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button variant="ghost" size="icon" onClick={() => { setEditingAnnouncement(a); setIsDialogOpen(true); }}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        {!a.is_published && (
                          <Button variant="ghost" size="icon" onClick={() => handlePublish(a.id)}>
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(a.id)} className="text-red-500">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <AnnouncementDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        initialData={editingAnnouncement}
        onSuccess={() => refetch()}
      />
    </div>
  );
}