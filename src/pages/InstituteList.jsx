import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Check } from 'lucide-react';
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
  Building2,
  Users,
  UserCheck,
  Calendar,
  DollarSign,
} from 'lucide-react';
import { useInstitutes, useDeleteInstitute, useActivateInstitute } from '../hooks/useInstitutes';
import { useAuthStore } from '../store/authStore';
import { toast } from 'sonner';
import { format } from 'date-fns';

const ITEMS_PER_PAGE = 20;

export function InstituteList() {
  const profile = useAuthStore((state) => state.profile);
  const isSuperAdmin = profile?.role === 'super_admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: institutesData, isLoading, isError, refetch } = useInstitutes({
    search: searchTerm,
    status: statusFilter,
    plan: planFilter,
    sortBy,
    sortOrder,
    limit: ITEMS_PER_PAGE,
    offset: (currentPage - 1) * ITEMS_PER_PAGE,
  });

  const deleteInstitute = useDeleteInstitute();

  const institutes = institutesData?.data || [];
  const totalCount = institutesData?.count || 0;
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to suspend this institute?')) return;
    try {
      await deleteInstitute.mutateAsync(id);
      toast.success('Institute suspended successfully.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to suspend institute.');
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      active: 'default',
      trial: 'secondary',
      expired: 'destructive',
      suspended: 'outline',
      cancelled: 'destructive',
    };
    return variants[status] || 'default';
  };

  const getPlanBadge = (plan) => {
    const variants = {
      free: 'secondary',
      starter: 'default',
      professional: 'default',
      enterprise: 'default',
    };
    return variants[plan] || 'secondary';
  };

  if (!isSuperAdmin) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">You don't have permission to view institutes.</p>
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
        <p className="text-red-600 font-medium">Failed to load institutes.</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Institutes</h1>
          <p className="text-muted-foreground">Manage all institutes on the platform.</p>
        </div>
        <Link to="/super-admin/institutes/new">
          <Button className="gap-2 shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4" /> New Institute
          </Button>
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, code, owner..."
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
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="trial">Trial</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={planFilter} onValueChange={setPlanFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Plans" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            <SelectItem value="free">Free</SelectItem>
            <SelectItem value="starter">Starter</SelectItem>
            <SelectItem value="professional">Professional</SelectItem>
            <SelectItem value="enterprise">Enterprise</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name">Name</SelectItem>
            <SelectItem value="created_at">Created Date</SelectItem>
            <SelectItem value="status">Status</SelectItem>
            <SelectItem value="plan">Plan</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
          {sortOrder === 'asc' ? '↑' : '↓'}
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Institutes ({totalCount})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Logo</TableHead>
                  <TableHead>Name / Code</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {institutes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan="9" className="text-center py-8 text-muted-foreground">
                      No institutes found.
                    </TableCell>
                  </TableRow>
                ) : (
                  institutes.map((inst) => (
                    <TableRow key={inst.id}>
                      <TableCell>
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={inst.logo_url} alt={inst.name} />
                          <AvatarFallback>{inst.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{inst.name}</p>
                          <p className="text-xs text-muted-foreground">{inst.code || inst.subdomain}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getPlanBadge(inst.plan)}>{inst.plan || 'free'}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadge(inst.status)}>{inst.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">{inst.owner_name || 'N/A'}</p>
                          <p className="text-xs text-muted-foreground">{inst.owner_email || ''}</p>
                        </div>
                      </TableCell>
                      <TableCell>{inst.students?.count || 0}</TableCell>
                      <TableCell>{inst.staff?.count || 0}</TableCell>
                      <TableCell>{format(new Date(inst.created_at), 'dd MMM yyyy')}</TableCell>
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
                              <Link to={`/super-admin/institutes/${inst.id}`}>
                                <Eye className="mr-2 h-4 w-4" /> View Details
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link to={`/super-admin/institutes/${inst.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {inst.status === 'active' && (
                              <DropdownMenuItem onClick={() => handleDelete(inst.id)} className="text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" /> Suspend
                              </DropdownMenuItem>
                            )}
                            {inst.status === 'suspended' && (
                              <DropdownMenuItem onClick={() => handleActivate(inst.id)} className="text-green-600">
                                <Check className="mr-2 h-4 w-4" /> Activate
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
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
    </div>
  );
}