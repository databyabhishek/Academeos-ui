import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Skeleton } from '../components/ui/skeleton';
import { Switch } from '../components/ui/switch'; // ✅ IMPORTANT
import { Search, Loader2, RefreshCw } from 'lucide-react';
import { useGlobalFlags, useUpdateGlobalFlag, useSetTenantOverride } from '../hooks/useFeatureFlags';
import { useAuthStore } from '../store/authStore';
import { toast } from 'sonner';

export function FeatureFlags() {
  const [searchTerm, setSearchTerm] = useState('');
  const profile = useAuthStore((state) => state.profile);
  const isSuperAdmin = profile?.role === 'super_admin';

  const { data: flags = [], isLoading, refetch } = useGlobalFlags();
  const updateGlobalFlag = useUpdateGlobalFlag();
  const setTenantOverride = useSetTenantOverride();

  const filteredFlags = flags.filter(f =>
    f.feature_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.feature_key.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleToggle = async (flagId, currentEnabled) => {
    try {
      await updateGlobalFlag.mutateAsync({
        flagId,
        updates: { default_enabled: !currentEnabled },
      });
      toast.success('Feature flag updated.');
      refetch();
    } catch (error) {
      toast.error(error.message || 'Failed to update flag.');
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">You don't have permission to manage feature flags.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Feature Flags</h1>
          <p className="text-muted-foreground">Enable or disable features globally.</p>
        </div>
        <Button variant="outline" onClick={() => refetch()} className="gap-2">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search features..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <span className="text-sm text-muted-foreground">{filteredFlags.length} features</span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Features</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredFlags.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No features found.</div>
          ) : (
            <div className="table-responsive">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Feature</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right min-w-[100px]">Toggle</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFlags.map((flag) => (
                    <TableRow key={flag.id}>
                      <TableCell className="font-medium">{flag.feature_name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{flag.category || 'Core'}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">{flag.description || '-'}</TableCell>
                      <TableCell>
                        <Badge variant={flag.default_enabled ? 'default' : 'secondary'}>
                          {flag.default_enabled ? 'Enabled' : 'Disabled'}
                        </Badge>
                        {flag.beta && <Badge variant="outline" className="ml-2">Beta</Badge>}
                        {flag.hidden && <Badge variant="outline" className="ml-2">Hidden</Badge>}
                      </TableCell>
                      <TableCell className="text-right py-2">
                        <Switch
                          checked={flag.default_enabled}
                          onCheckedChange={() => handleToggle(flag.id, flag.default_enabled)}
                          disabled={updateGlobalFlag.isPending}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}