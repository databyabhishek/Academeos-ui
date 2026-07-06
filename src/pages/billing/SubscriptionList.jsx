import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import {
  Search,
  MoreHorizontal,
  Eye,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useAllSubscriptions, useCancelSubscription, usePauseSubscription, useResumeSubscription, useExtendTrial } from '../../hooks/billing/useSubscriptions';
import { usePlans } from '../../hooks/billing/usePlans';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'sonner';
import { format } from 'date-fns';

const ITEMS_PER_PAGE = 20;

export function SubscriptionList() {
  const profile = useAuthStore((state) => state.profile);
  const isSuperAdmin = profile?.role === 'super_admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const { data: subsData, isLoading, isError, refetch } = useAllSubscriptions({
    search: searchTerm,
    status: statusFilter,
    planId: planFilter,
    limit: ITEMS_PER_PAGE,
    offset: (currentPage - 1) * ITEMS_PER_PAGE,
  });
  const { data: plans = [] } = usePlans({ is_active: true });

  const cancelSub = useCancelSubscription();
  const pauseSub = usePauseSubscription();
  const resumeSub = useResumeSubscription();
  const extendTrial = useExtendTrial();

  const subscriptions = subsData?.data || [];
  const totalCount = subsData?.count || 0;
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const handleStatusChange = async (tenantId, action) => {
    try {
      if (action === 'cancel') await cancelSub.mutateAsync(tenantId);
      else if (action === 'pause') await pauseSub.mutateAsync(tenantId);
      else if (action === 'resume') await resumeSub.mutateAsync(tenantId);
      else if (action === 'extend') await extendTrial.mutateAsync({ tenantId, extraDays: 14 });
      toast.success('Subscription updated.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to update subscription.');
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      trial: 'secondary',
      active: 'default',
      suspended: 'outline',
      expired: 'destructive',
      cancelled: 'destructive',
      pending_cancellation: 'outline',
    };
    return variants[status] || 'secondary';
  };

  if (!isSuperAdmin) return <p className="text-red-500">Access Denied</p>;

  if (isLoading) return <div className="flex items-center justify-center h-96"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load subscriptions.</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Subscriptions</h1>
          <p className="text-muted-foreground">Manage all tenant subscriptions.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by tenant or plan..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            <SelectItem value="trial">Trial</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={planFilter} onValueChange={setPlanFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Plans" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All</SelectItem>
            {plans.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground self-center">{totalCount} subscriptions</span>
      </div>

      <Card>
        <CardHeader><CardTitle>All Subscriptions</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tenant</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>Expiry / Trial End</TableHead>
                  <TableHead>Auto Renewal</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subscriptions.length === 0 ? (
                  <TableRow><TableCell colSpan="7" className="text-center py-8 text-muted-foreground">No subscriptions found.</TableCell></TableRow>
                ) : (
                  subscriptions.map((sub) => (
                    <TableRow key={sub.id}>
                      <TableCell className="font-medium">{sub.tenant?.name || 'N/A'}</TableCell>
                      <TableCell>{sub.plan?.name || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadge(sub.status)}>{sub.status}</Badge>
                      </TableCell>
                      <TableCell>{format(new Date(sub.start_date), 'dd MMM yyyy')}</TableCell>
                      <TableCell>
                        {sub.expiry_date ? format(new Date(sub.expiry_date), 'dd MMM yyyy') : 'N/A'}
                        {sub.trial_end_date && ` (Trial: ${format(new Date(sub.trial_end_date), 'dd MMM')})`}
                      </TableCell>
                      <TableCell>{sub.auto_renewal ? 'Yes' : 'No'}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                              <Link to={`/super-admin/institutes/${sub.tenant_id}`}>
                                <Eye className="mr-2 h-4 w-4" /> View Institute
                              </Link>
                            </DropdownMenuItem>
                            {sub.status === 'active' && (
                              <>
                                <DropdownMenuItem onClick={() => handleStatusChange(sub.tenant_id, 'pause')}>
                                  Pause
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleStatusChange(sub.tenant_id, 'cancel')} className="text-red-600">
                                  Cancel
                                </DropdownMenuItem>
                              </>
                            )}
                            {(sub.status === 'suspended' || sub.status === 'cancelled') && (
                              <DropdownMenuItem onClick={() => handleStatusChange(sub.tenant_id, 'resume')}>
                                Resume
                              </DropdownMenuItem>
                            )}
                            {sub.status === 'trial' && (
                              <DropdownMenuItem onClick={() => handleStatusChange(sub.tenant_id, 'extend')}>
                                Extend Trial (+14 days)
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

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1}>Previous</Button>
            <Button variant="outline" size="sm" onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}