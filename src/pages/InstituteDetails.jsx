import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import {
  AlertCircle,
  Loader2,
  RefreshCw,
  ArrowLeft,
  Edit,
  DollarSign,
  Users,
  UserCheck,
  Calendar,
  Activity,
  Flag,
  Settings,
  Building2,   // ← ADD THIS
} from 'lucide-react';
import { useInstitute, useInstituteStats, useBranches, useInstituteUsers, useFeatureOverrides, useAuditLogs, useActivateInstitute, useSuspendInstitute, useResetTrial, useChangePlan } from '../hooks/useInstitutes';
import { useAuthStore } from '../store/authStore';
import { format } from 'date-fns';
import { toast } from 'sonner';

export function InstituteDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const profile = useAuthStore((state) => state.profile);
  const isSuperAdmin = profile?.role === 'super_admin';

  const [activeTab, setActiveTab] = useState('overview');

  const { data: institute, isLoading: instLoading, isError: instError, refetch: refetchInst } = useInstitute(id);
  const { data: stats, isLoading: statsLoading } = useInstituteStats(id);
  const { data: branches, isLoading: branchesLoading } = useBranches(id);
  const { data: users, isLoading: usersLoading } = useInstituteUsers(id);
  const { data: overrides, isLoading: overridesLoading } = useFeatureOverrides(id);
  const { data: auditLogs, isLoading: auditLoading } = useAuditLogs(id, 10);

  const activate = useActivateInstitute();
  const suspend = useSuspendInstitute();
  const resetTrial = useResetTrial();
  const changePlan = useChangePlan();

  if (!isSuperAdmin) {
    return <p className="text-red-500">Access Denied</p>;
  }

  if (instLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (instError || !institute) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load institute details.</p>
        <Button variant="outline" onClick={() => refetchInst()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  const handleActivate = async () => {
    try {
      await activate.mutateAsync(id);
      toast.success('Institute activated.');
      refetchInst();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleSuspend = async () => {
    try {
      await suspend.mutateAsync(id);
      toast.success('Institute suspended.');
      refetchInst();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleResetTrial = async () => {
    try {
      await resetTrial.mutateAsync({ id, days: 14 });
      toast.success('Trial reset for 14 days.');
      refetchInst();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back & Actions */}
      <div className="flex items-center gap-4">
        <Link to="/super-admin/institutes">
          <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold">{institute.name}</h1>
        <Badge variant="outline">{institute.code}</Badge>
        <Badge variant={getStatusBadge(institute.status)}>{institute.status}</Badge>
        <div className="ml-auto flex gap-2">
          <Link to={`/super-admin/institutes/${id}/edit`}>
            <Button variant="outline" size="sm"><Edit className="h-4 w-4 mr-1" /> Edit</Button>
          </Link>
          {institute.status === 'active' && (
            <Button variant="destructive" size="sm" onClick={handleSuspend}>Suspend</Button>
          )}
          {institute.status === 'suspended' && (
            <Button variant="default" size="sm" onClick={handleActivate}>Activate</Button>
          )}
          {institute.status === 'trial' && (
            <Button variant="outline" size="sm" onClick={handleResetTrial}>Reset Trial</Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="statistics">Statistics</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="branches">Branches</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="audit">Audit Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader><CardTitle className="text-sm">Institute Info</CardTitle></CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p><strong>Code:</strong> {institute.code}</p>
                <p><strong>Subdomain:</strong> {institute.subdomain}</p>
                <p><strong>Type:</strong> {institute.type}</p>
                <p><strong>Academic Session:</strong> {institute.academic_session}</p>
                <p><strong>Website:</strong> <a href={institute.website} target="_blank" className="text-primary">{institute.website}</a></p>
                <p><strong>Description:</strong> {institute.description}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Contact</CardTitle></CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p><strong>Owner:</strong> {institute.owner_name}</p>
                <p><strong>Email:</strong> {institute.owner_email}</p>
                <p><strong>Phone:</strong> {institute.owner_phone}</p>
                <p><strong>Principal:</strong> {institute.principal}</p>
                <p><strong>Coordinator:</strong> {institute.coordinator}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Address</CardTitle></CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p>{institute.address}</p>
                <p>{institute.city}, {institute.state}</p>
                <p>{institute.country} - {institute.zip}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Subscription</CardTitle></CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p><strong>Plan:</strong> {institute.plan}</p>
                <p><strong>Trial Days:</strong> {institute.trial_days}</p>
                <p><strong>Expiry:</strong> {institute.expiry_date ? format(new Date(institute.expiry_date), 'dd MMM yyyy') : 'N/A'}</p>
                <p><strong>Student Limit:</strong> {institute.student_limit}</p>
                <p><strong>Staff Limit:</strong> {institute.staff_limit}</p>
                <p><strong>Storage Limit:</strong> {(institute.storage_limit / (1024*1024*1024)).toFixed(1)} GB</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Settings</CardTitle></CardHeader>
              <CardContent className="space-y-1 text-sm">
                <p><strong>Timezone:</strong> {institute.timezone}</p>
                <p><strong>Currency:</strong> {institute.currency}</p>
                <p><strong>Language:</strong> {institute.language}</p>
                <p><strong>Date Format:</strong> {institute.date_format}</p>
                <p><strong>Theme:</strong> {institute.theme}</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="statistics">
          {statsLoading ? <Loader2 className="h-8 w-8 animate-spin" /> : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Students" value={stats?.totalStudents || 0} icon={<Users className="h-4 w-4" />} />
              <StatCard label="Teachers" value={stats?.totalTeachers || 0} icon={<UserCheck className="h-4 w-4" />} />
              <StatCard label="Parents" value={stats?.totalParents || 0} icon={<Users className="h-4 w-4" />} />
              <StatCard label="Staff" value={stats?.totalStaff || 0} icon={<Users className="h-4 w-4" />} />
              <StatCard label="Attendance Today" value={stats?.attendanceToday || 0} icon={<Calendar className="h-4 w-4" />} />
              <StatCard label="Fee Collection" value={`₹${stats?.feeCollection || 0}`} icon={<DollarSign className="h-4 w-4" />} />
              <StatCard label="Pending Fees" value={`₹${stats?.pendingFees || 0}`} icon={<AlertCircle className="h-4 w-4" />} />
              <StatCard label="Upcoming Exams" value={stats?.upcomingExams || 0} icon={<Activity className="h-4 w-4" />} />
              <StatCard label="Homework" value={stats?.homework || 0} icon={<Activity className="h-4 w-4" />} />
              <StatCard label="Storage Used" value={`${(stats?.storageUsed || 0) / (1024*1024*1024)} GB`} icon={<Activity className="h-4 w-4" />} />
            </div>
          )}
        </TabsContent>

        <TabsContent value="features">
          {overridesLoading ? <Loader2 className="h-8 w-8 animate-spin" /> : (
            <Card>
              <CardHeader><CardTitle>Feature Overrides</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Manage tenant-specific feature overrides.</p>
                {/* We'll implement a table here later */}
                <pre className="text-xs bg-muted p-4 rounded">{JSON.stringify(overrides, null, 2)}</pre>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="users">
          {usersLoading ? <Loader2 className="h-8 w-8 animate-spin" /> : (
            <Card>
              <CardHeader><CardTitle>Users</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
                    <tbody>
                      {users?.map(u => (
                        <tr key={u.id}><td>{u.full_name}</td><td>{u.email}</td><td><Badge variant="outline">{u.role}</Badge></td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="branches">
          {branchesLoading ? <Loader2 className="h-8 w-8 animate-spin" /> : (
            <Card>
              <CardHeader><CardTitle>Branches</CardTitle></CardHeader>
              <CardContent>
                {branches?.length === 0 ? <p>No branches found.</p> : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr><th>Name</th><th>Code</th><th>City</th><th>Status</th></tr></thead>
                      <tbody>
                        {branches?.map(b => (
                          <tr key={b.id}><td>{b.name}</td><td>{b.code}</td><td>{b.city}</td><td><Badge variant={b.status === 'active' ? 'default' : 'secondary'}>{b.status}</Badge></td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="billing">
          <Card>
            <CardHeader><CardTitle>Billing & Invoices</CardTitle></CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Billing integration coming soon.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit">
          {auditLoading ? <Loader2 className="h-8 w-8 animate-spin" /> : (
            <Card>
              <CardHeader><CardTitle>Audit Logs</CardTitle></CardHeader>
              <CardContent>
                {auditLogs?.length === 0 ? <p>No logs.</p> : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr><th>Action</th><th>Entity</th><th>Time</th></tr></thead>
                      <tbody>
                        {auditLogs?.map(a => (
                          <tr key={a.id}><td>{a.action}</td><td>{a.entity_type}</td><td>{format(new Date(a.created_at), 'dd MMM yyyy HH:mm')}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}

function getStatusBadge(status) {
  const variants = { active: 'default', trial: 'secondary', expired: 'destructive', suspended: 'outline', cancelled: 'destructive' };
  return variants[status] || 'default';
}