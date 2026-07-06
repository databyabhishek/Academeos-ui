import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Switch } from '../../components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Loader2, ArrowLeft } from 'lucide-react';
import { usePlan, useCreatePlan, useUpdatePlan } from '../../hooks/billing/usePlans';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'sonner';

const defaultLimits = {
  students: 0,
  teachers: 0,
  parents: 0,
  staff: 0,
  branches: 0,
  storage_gb: 1,
  api_requests: 1000,
  sms_credits: 0,
  email_credits: 0,
};

const defaultModules = {
  attendance: false,
  students: false,
  teachers: false,
  staff: false,
  fees: false,
  examination: false,
  reports: false,
  homework: false,
  timetable: false,
  library: false,
  hostel: false,
  transport: false,
  inventory: false,
  payroll: false,
  parent_portal: false,
  student_portal: false,
  ai_assistant: false,
  whatsapp: false,
  sms: false,
  white_label: false,
  custom_branding: false,
  analytics: false,
};

export function PlanForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const profile = useAuthStore((state) => state.profile);
  const isSuperAdmin = profile?.role === 'super_admin';

  const { data: existingPlan, isLoading: planLoading } = usePlan(id);
  const createPlan = useCreatePlan();
  const updatePlan = useUpdatePlan();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    monthly_price: 0,
    quarterly_price: 0,
    yearly_price: 0,
    currency: 'INR',
    trial_days: 0,
    is_active: true,
    sort_order: 0,
    limits: { ...defaultLimits },
    modules: { ...defaultModules },
  });

  useEffect(() => {
    if (existingPlan) {
      setFormData({
        name: existingPlan.name || '',
        description: existingPlan.description || '',
        monthly_price: existingPlan.monthly_price || 0,
        quarterly_price: existingPlan.quarterly_price || 0,
        yearly_price: existingPlan.yearly_price || 0,
        currency: existingPlan.currency || 'INR',
        trial_days: existingPlan.trial_days || 0,
        is_active: existingPlan.is_active !== undefined ? existingPlan.is_active : true,
        sort_order: existingPlan.sort_order || 0,
        limits: { ...defaultLimits, ...existingPlan.limits },
        modules: { ...defaultModules, ...existingPlan.modules },
      });
    }
  }, [existingPlan]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        monthly_price: parseFloat(formData.monthly_price),
        quarterly_price: parseFloat(formData.quarterly_price),
        yearly_price: parseFloat(formData.yearly_price),
        currency: formData.currency,
        trial_days: parseInt(formData.trial_days) || 0,
        is_active: formData.is_active,
        sort_order: parseInt(formData.sort_order) || 0,
        limits: formData.limits,
        modules: formData.modules,
      };
      if (isEdit) {
        await updatePlan.mutateAsync({ id, updates: payload });
        toast.success('Plan updated successfully.');
      } else {
        await createPlan.mutateAsync(payload);
        toast.success('Plan created successfully.');
      }
      navigate('/super-admin/plans');
    } catch (error) {
      toast.error(error.message || 'Failed to save plan.');
    }
  };

  if (!isSuperAdmin) return <p className="text-red-500">Access Denied</p>;

  if (isEdit && planLoading) return <div className="flex items-center justify-center h-96"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => navigate('/super-admin/plans')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">{isEdit ? 'Edit Plan' : 'Create New Plan'}</h1>
      </div>
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader><CardTitle>Plan Details</CardTitle></CardHeader>
          <CardContent>
            <Tabs defaultValue="general" className="space-y-4">
              <TabsList>
                <TabsTrigger value="general">General</TabsTrigger>
                <TabsTrigger value="limits">Limits</TabsTrigger>
                <TabsTrigger value="modules">Modules</TabsTrigger>
              </TabsList>

              <TabsContent value="general" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Plan Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="monthly">Monthly Price (₹)</Label>
                    <Input
                      id="monthly"
                      type="number"
                      step="0.01"
                      value={formData.monthly_price}
                      onChange={(e) => setFormData({ ...formData, monthly_price: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="yearly">Yearly Price (₹)</Label>
                    <Input
                      id="yearly"
                      type="number"
                      step="0.01"
                      value={formData.yearly_price}
                      onChange={(e) => setFormData({ ...formData, yearly_price: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="trial_days">Trial Days</Label>
                    <Input
                      id="trial_days"
                      type="number"
                      value={formData.trial_days}
                      onChange={(e) => setFormData({ ...formData, trial_days: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sort_order">Sort Order</Label>
                    <Input
                      id="sort_order"
                      type="number"
                      value={formData.sort_order}
                      onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                  />
                  <Label htmlFor="is_active">Active</Label>
                </div>
              </TabsContent>

              <TabsContent value="limits" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {Object.keys(defaultLimits).map((key) => (
                    <div className="space-y-2" key={key}>
                      <Label htmlFor={key}>{key.replace('_', ' ').toUpperCase()}</Label>
                      <Input
                        id={key}
                        type="number"
                        value={formData.limits[key] || 0}
                        onChange={(e) => setFormData({
                          ...formData,
                          limits: { ...formData.limits, [key]: parseInt(e.target.value) || 0 }
                        })}
                      />
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="modules" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {Object.keys(defaultModules).map((key) => (
                    <div className="flex items-center gap-2" key={key}>
                      <Switch
                        id={`module-${key}`}
                        checked={formData.modules[key] || false}
                        onCheckedChange={(checked) => setFormData({
                          ...formData,
                          modules: { ...formData.modules, [key]: checked }
                        })}
                      />
                      <Label htmlFor={`module-${key}`}>{key.replace('_', ' ').toUpperCase()}</Label>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardContent className="border-t pt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => navigate('/super-admin/plans')}>Cancel</Button>
            <Button type="submit" disabled={createPlan.isPending || updatePlan.isPending}>
              {(createPlan.isPending || updatePlan.isPending) ? <Loader2 className="h-4 w-4 animate-spin" /> : (isEdit ? 'Update' : 'Create')}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}