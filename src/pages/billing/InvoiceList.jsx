import { useState } from 'react';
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
  Search,
  Loader2,
  AlertCircle,
  RefreshCw,
  Download,
} from 'lucide-react';
import { useInvoices, useUpdateInvoiceStatus } from '../../hooks/billing/useInvoices';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'sonner';
import { format } from 'date-fns';

export function InvoiceList() {
  const profile = useAuthStore((state) => state.profile);
  const isSuperAdmin = profile?.role === 'super_admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { data: invoices = [], isLoading, isError, refetch } = useInvoices({
    status: statusFilter || undefined,
  });
  const updateStatus = useUpdateInvoiceStatus();

  const handleStatusChange = async (id, status) => {
    try {
      await updateStatus.mutateAsync({ id, status });
      toast.success('Invoice status updated.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to update invoice.');
    }
  };

  const handleDownload = (id) => {
    toast.info('PDF download placeholder – coming soon.');
  };

  const getStatusBadge = (status) => {
    const variants = {
      paid: 'default',
      pending: 'secondary',
      failed: 'destructive',
      refunded: 'outline',
      cancelled: 'destructive',
    };
    return variants[status] || 'secondary';
  };

  if (!isSuperAdmin) return <p className="text-red-500">Access Denied</p>;

  if (isLoading) return <div className="flex items-center justify-center h-96"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load invoices.</p>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  // Filter by search (tenant name)
  const filtered = invoices.filter(inv => inv.description?.toLowerCase().includes(searchTerm.toLowerCase()) || inv.invoice_number.includes(searchTerm));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
          <p className="text-muted-foreground">View and manage invoices.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by invoice #..."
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
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground self-center">{filtered.length} invoices</span>
      </div>

      <Card>
        <CardHeader><CardTitle>All Invoices</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow><TableCell colSpan="6" className="text-center py-8 text-muted-foreground">No invoices found.</TableCell></TableRow>
                ) : (
                  filtered.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-mono">{inv.invoice_number}</TableCell>
                      <TableCell>{inv.description}</TableCell>
                      <TableCell>₹{inv.amount}</TableCell>
                      <TableCell>{format(new Date(inv.due_date), 'dd MMM yyyy')}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadge(inv.status)}>{inv.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleDownload(inv.id)}>
                          <Download className="h-4 w-4" />
                        </Button>
                        {inv.status === 'pending' && (
                          <>
                            <Button variant="outline" size="sm" onClick={() => handleStatusChange(inv.id, 'paid')}>Mark Paid</Button>
                            <Button variant="destructive" size="sm" onClick={() => handleStatusChange(inv.id, 'cancelled')}>Cancel</Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}