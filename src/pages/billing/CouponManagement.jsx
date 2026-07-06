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
  Search,
  Loader2,
  AlertCircle,
  RefreshCw,
  Plus,
  Edit,
  Trash2,
} from 'lucide-react';
import { useCoupons, useDeleteCoupon } from '../../hooks/billing/useCoupons';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'sonner';
import { format } from 'date-fns';

export function CouponManagement() {
  const profile = useAuthStore((state) => state.profile);
  const isSuperAdmin = profile?.role === 'super_admin';

  const [searchTerm, setSearchTerm] = useState('');
  const { data: coupons = [], isLoading, isError, refetch } = useCoupons({ code: searchTerm });
  const deleteCoupon = useDeleteCoupon();

  const handleDelete = async (id) => {
    if (!confirm('Delete this coupon?')) return;
    try {
      await deleteCoupon.mutateAsync(id);
      toast.success('Coupon deleted.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to delete.');
    }
  };

  if (!isSuperAdmin) return <p className="text-red-500">Access Denied</p>;

  if (isLoading) return <div className="flex items-center justify-center h-96"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load coupons.</p>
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
          <h1 className="text-3xl font-bold tracking-tight">Coupons</h1>
          <p className="text-muted-foreground">Manage discount coupons.</p>
        </div>
        <Button className="gap-2 shadow-lg shadow-primary/20" onClick={() => toast.info('Coupon creation form coming soon.')}>
          <Plus className="h-4 w-4" /> New Coupon
        </Button>
      </div>

      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by coupon code..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Card>
        <CardHeader><CardTitle>All Coupons</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead>Usage Limit</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {coupons.length === 0 ? (
                  <TableRow><TableCell colSpan="7" className="text-center py-8 text-muted-foreground">No coupons found.</TableCell></TableRow>
                ) : (
                  coupons.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono font-bold">{c.code}</TableCell>
                      <TableCell>{c.type}</TableCell>
                      <TableCell>{c.type === 'percentage' ? `${c.value}%` : `₹${c.value}`}</TableCell>
                      <TableCell>{c.expiry_date ? format(new Date(c.expiry_date), 'dd MMM yyyy') : 'Never'}</TableCell>
                      <TableCell>{c.usage_limit || 'Unlimited'}</TableCell>
                      <TableCell>
                        <Badge variant={c.is_active ? 'default' : 'secondary'}>
                          {c.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => toast.info('Edit coupon coming soon.')}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id)} className="text-red-500">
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
    </div>
  );
}