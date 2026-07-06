import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Skeleton } from '../components/ui/skeleton';
import { CheckCircle, Clock, AlertCircle, Bell, Mail, MessageSquare, Check, X } from 'lucide-react';
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '../hooks/useNotifications';
import { useUnreadCount } from '../hooks/useNotifications';
import { format } from 'date-fns';
import { toast } from 'sonner';

export function NotificationCenter() {
  const [filter, setFilter] = useState('all');
  const { data: notifications = [], isLoading } = useNotifications();
  const { data: unreadCount } = useUnreadCount();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const filtered = notifications.filter(n => {
    if (filter === 'unread') return !n.read_at;
    if (filter === 'read') return n.read_at;
    return true;
  });

  const handleMarkRead = async (id) => {
    try {
      await markRead.mutateAsync(id);
      // toast handled in mutation
    } catch (error) {
      toast.error('Failed to mark as read.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead.mutateAsync();
      toast.success('All notifications marked as read.');
    } catch (error) {
      toast.error('Failed to mark all as read.');
    }
  };

  const getIcon = (type) => {
    const icons = {
      announcement: <Bell className="h-4 w-4" />,
      invitation: <Mail className="h-4 w-4" />,
      fee_due: <AlertCircle className="h-4 w-4" />,
      exam_scheduled: <Clock className="h-4 w-4" />,
      default: <Bell className="h-4 w-4" />,
    };
    return icons[type] || icons.default;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground">Stay updated with important events.</p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" onClick={handleMarkAllRead} disabled={markAllRead.isPending}>
              <Check className="h-4 w-4 mr-1" /> Mark All Read
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="all" onValueChange={setFilter}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="unread">Unread {unreadCount > 0 && <Badge variant="destructive" className="ml-1">{unreadCount}</Badge>}</TabsTrigger>
          <TabsTrigger value="read">Read</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="space-y-4">
          {filtered.map(renderNotification)}
        </TabsContent>
        <TabsContent value="unread" className="space-y-4">
          {filtered.map(renderNotification)}
        </TabsContent>
        <TabsContent value="read" className="space-y-4">
          {filtered.map(renderNotification)}
        </TabsContent>
      </Tabs>
    </div>
  );

  function renderNotification(n) {
    return (
      <Card key={n.id} className={!n.read_at ? 'border-l-4 border-l-primary' : ''}>
        <CardContent className="p-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <div className="mt-1 text-muted-foreground">{getIcon(n.type)}</div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium">{n.subject}</p>
                {!n.read_at && <Badge variant="secondary">New</Badge>}
              </div>
              <p className="text-sm text-muted-foreground">{n.content}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {format(new Date(n.created_at), 'dd MMM yyyy, h:mm a')}
              </p>
            </div>
          </div>
          {!n.read_at && (
            <Button variant="ghost" size="sm" onClick={() => handleMarkRead(n.id)} disabled={markRead.isPending}>
              Mark Read
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }
}