import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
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
  Loader2,
  AlertCircle,
  RefreshCw,
  Plus,
  Send,
  X,
  Copy,
  Clock,
  CheckCircle,
} from 'lucide-react';
import { useInvitations, useCreateInvitation, useResendInvitation, useCancelInvitation } from '../hooks/useInvitations';
import { useAuthStore } from '../store/authStore';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { SendInvitationDialog } from '../components/invitations/SendInvitationDialog';

const ITEMS_PER_PAGE = 10;

export function InvitationManagement() {
  const profile = useAuthStore((state) => state.profile);
  const isAdmin = profile?.role === 'institute_admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: invitations = [], isLoading, isError, refetch } = useInvitations();
  const createInvitation = useCreateInvitation();
  const resendInvitation = useResendInvitation();
  const cancelInvitation = useCancelInvitation();

  // Filter and paginate
  const filtered = invitations.filter(inv => {
    const matchesSearch = inv.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);

  const handleResend = async (id) => {
    try {
      await resendInvitation.mutateAsync(id);
      toast.success('Invitation resent.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to resend.');
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this invitation?')) return;
    try {
      await cancelInvitation.mutateAsync(id);
      toast.success('Invitation cancelled.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to cancel.');
    }
  };

  const handleCopyLink = (token) => {
    const link = `${window.location.origin}/accept-invitation?token=${token}`;
    navigator.clipboard.writeText(link);
    toast.success('Invitation link copied to clipboard.');
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'secondary',
      accepted: 'default',
      expired: 'destructive',
      cancelled: 'outline',
    };
    const icons = {
      pending: <Clock className="h-3 w-3 mr-1" />,
      accepted: <CheckCircle className="h-3 w-3 mr-1" />,
      expired: <AlertCircle className="h-3 w-3 mr-1" />,
      cancelled: <X className="h-3 w-3 mr-1" />,
    };
    return (
      <Badge variant={variants[status] || 'secondary'} className="flex items-center gap-1">
        {icons[status]}
        {status}
      </Badge>
    );
  };

  if (!isAdmin) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">You don't have permission to manage invitations.</p>
      </div>
    );
  }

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
        <p className="text-red-600 font-medium">Failed to load invitations.</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Invitations</h1>
          <p className="text-muted-foreground">Invite teachers, parents, and students to your institute.</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} className="gap-2 shadow-lg shadow-primary/20">
          <Plus className="h-4 w-4" /> Send Invitation
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by email..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="accepted">Accepted</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground self-center">{filtered.length} invitations</span>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Invitations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Sent By</TableHead>
                  <TableHead>Sent Date</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan="7" className="text-center py-8 text-muted-foreground">
                      No invitations found.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginated.map((inv) => {
                    const sentBy = inv.invited_by_profile?.full_name || 'Unknown';
                    return (
                      <TableRow key={inv.id}>
                        <TableCell className="font-medium">{inv.email}</TableCell>
                        <TableCell>{inv.role}</TableCell>
                        <TableCell>{getStatusBadge(inv.status)}</TableCell>
                        <TableCell>{sentBy}</TableCell>
                        <TableCell>{format(new Date(inv.created_at), 'dd MMM yyyy')}</TableCell>
                        <TableCell>{format(new Date(inv.expires_at), 'dd MMM yyyy')}</TableCell>
                        <TableCell className="text-right space-x-1">
                          {inv.status === 'pending' && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleCopyLink(inv.token)}
                                title="Copy invitation link"
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleResend(inv.id)}
                                disabled={resendInvitation.isPending}
                                title="Resend invitation"
                              >
                                <Send className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleCancel(inv.id)}
                                disabled={cancelInvitation.isPending}
                                title="Cancel invitation"
                                className="text-red-500 hover:text-red-700"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          {inv.status === 'accepted' && (
                            <Badge variant="default">Accepted</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</p>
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

      {/* Send Invitation Dialog */}
      <SendInvitationDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSuccess={() => refetch()}
      />
    </div>
  );
}