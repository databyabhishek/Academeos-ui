import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Switch } from '../components/ui/switch';
import { Label } from '../components/ui/label';
import { Skeleton } from '../components/ui/skeleton';
import { useNotificationPreferences, useUpdateNotificationPreference } from '../hooks/useNotificationPreferences';
import { toast } from 'sonner';

const channelLabels = {
  email: 'Email',
  whatsapp: 'WhatsApp',
  in_app: 'In-App',
  sms: 'SMS',
  push: 'Push Notifications',
};

export function NotificationPreferences() {
  const { data: preferences, isLoading } = useNotificationPreferences();
  const updatePreference = useUpdateNotificationPreference();

  const handleToggle = async (channel, enabled) => {
    try {
      await updatePreference.mutateAsync({ channel, enabled });
      toast.success(`${channelLabels[channel]} preference updated.`);
    } catch (error) {
      toast.error('Failed to update preference.');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Notification Preferences</h1>
      <p className="text-muted-foreground">Choose how you want to receive notifications.</p>
      <Card>
        <CardHeader><CardTitle>Channels</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {preferences && preferences.map((pref) => (
            <div key={pref.channel} className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <Label className="font-medium">{channelLabels[pref.channel] || pref.channel}</Label>
                <p className="text-sm text-muted-foreground">Receive notifications via {channelLabels[pref.channel] || pref.channel}</p>
              </div>
              <Switch
                checked={pref.enabled}
                onCheckedChange={(checked) => handleToggle(pref.channel, checked)}
                disabled={updatePreference.isPending}
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}