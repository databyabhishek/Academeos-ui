import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Users, CalendarCheck, DollarSign, UserCog, GraduationCap, User, DollarSign as RevenueIcon, CreditCard, BarChart3 } from 'lucide-react';

const reportCategories = [
  { name: 'Student Reports', icon: Users, href: '/reports/students', color: 'from-blue-500/10' },
  { name: 'Attendance Reports', icon: CalendarCheck, href: '/reports/attendance', color: 'from-green-500/10' },
  { name: 'Fee Reports', icon: DollarSign, href: '/reports/fees', color: 'from-amber-500/10' },
  { name: 'Teacher Reports', icon: UserCog, href: '/reports/teachers', color: 'from-purple-500/10' },
  { name: 'Examination Reports', icon: GraduationCap, href: '/reports/examinations', color: 'from-indigo-500/10' },
  { name: 'Parent Reports', icon: User, href: '/reports/parents', color: 'from-pink-500/10' },
  { name: 'Revenue Reports', icon: RevenueIcon, href: '/reports/revenue', color: 'from-emerald-500/10' },
  { name: 'Subscription Reports', icon: CreditCard, href: '/reports/subscriptions', color: 'from-rose-500/10' },
  { name: 'Platform Reports', icon: BarChart3, href: '/reports/platform', color: 'from-slate-500/10' },
];

export function Reports() {
  const isSuperAdmin = useAuthStore((state) => state.profile?.role === 'super_admin');

  // Filter out platform reports for non-super-admin
  const filtered = isSuperAdmin ? reportCategories : reportCategories.filter(r => r.href !== '/reports/platform');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
        <p className="text-muted-foreground">Generate and export reports across all modules.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((category) => {
          const Icon = category.icon;
          return (
            <Link key={category.href} to={category.href}>
              <Card className="group relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 cursor-pointer">
                <div className={`absolute inset-0 bg-gradient-to-br ${category.color} to-transparent pointer-events-none`} />
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">{category.name}</CardTitle>
                  <Icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">View detailed reports</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}