import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  DollarSign,
  Filter,
  Settings,
  PieChart,
  FileText,
  CreditCard,
  History,
  AlertCircle,
  UserCog,
  BookOpen,
  Layers,
  GraduationCap,
  BarChart3,
  Trophy,
  Building2,
  Gift,
  Flag,
  Bell,
  Activity,
  Home,
  User,
  School,
  ClipboardList,
  Mail,
  Megaphone,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';

// ============================================================
// Helper: Add featureKey to child items if parent has one
// ============================================================
const withFeatureKey = (items, parentKey) => {
  return items.map(item => ({
    ...item,
    featureKey: item.featureKey || parentKey,
  }));
};

// ============================================================
// MAIN NAVIGATION CONFIG
// ============================================================
export const navItems = [
  // ==========================================================
  // SUPER ADMIN PLATFORM
  // ==========================================================
  {
    name: "Dashboard",
    href: "/super-admin",
    icon: LayoutDashboard,
    roles: ['super_admin'],
  },
  {
    name: "Platform",
    icon: Building2,
    roles: ['super_admin'],
    children: [
      { name: "Institutes", href: "/super-admin/institutes", icon: Building2 },
      { name: "Users", href: "/super-admin/users", icon: Users },
      { name: "Feature Flags", href: "/feature-flags", icon: Flag },
    ],
  },
  {
    name: "Subscriptions",
    icon: CreditCard,
    roles: ['super_admin'],
    children: [
      { name: "Plans", href: "/super-admin/plans", icon: CreditCard },
      { name: "Billing", href: "/super-admin/billing", icon: DollarSign },
      { name: "Coupons", href: "/super-admin/coupons", icon: Gift },
      { name: "Subscriptions", href: "/super-admin/subscriptions", icon: Users },
      { name: "Invoices", href: "/super-admin/invoices", icon: FileText },
    ],
  },
  {
    name: "Analytics",
    icon: BarChart3,
    roles: ['super_admin'],
    children: [
      { name: "Platform Reports", href: "/reports/platform", icon: PieChart },
      { name: "Revenue", href: "/reports/revenue", icon: DollarSign },
      { name: "Usage", href: "/reports/usage", icon: Activity },
    ],
  },
  {
    name: "System",
    icon: Settings,
    roles: ['super_admin'],
    children: [
      { name: "Audit Logs", href: "/super-admin/audit", icon: ClipboardList },
      { name: "Notifications", href: "/notifications", icon: Bell },
      { name: "Settings", href: "/super-admin/settings", icon: Settings },
    ],
  },

  // ==========================================================
  // INSTITUTE ADMIN & ERP
  // ==========================================================
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
    roles: ['institute_admin', 'teacher', 'parent', 'student'],
  },
  {
    name: "Admissions",
    icon: Users,
    roles: ['institute_admin', 'teacher'],
    featureKey: 'students',
    children: [
      { name: "Students", href: "/students", icon: Users },
      { name: "Parents", href: "/parents", icon: User },
    ],
  },
  {
    name: "Academics",
    icon: GraduationCap,
    roles: ['institute_admin', 'teacher'],
    featureKey: 'academics',
    children: [
      { name: "Attendance", href: "/attendance", icon: CalendarCheck },
      { name: "Teachers", href: "/teachers", icon: UserCog },
      { name: "Staff", href: "/staff", icon: User },
      { name: "Examinations", href: "/examination-dashboard", icon: GraduationCap },
      { name: "Homework", href: "/homework", icon: BookOpen },
      { name: "Timetable", href: "/timetable", icon: CalendarCheck },
    ],
  },
  {
    name: "Finance",
    icon: DollarSign,
    roles: ['institute_admin', 'parent'],
    featureKey: 'fees',
    children: [
      { name: "Fees", href: "/fee-dashboard", icon: DollarSign },
      { name: "Fee Structures", href: "/fee-structures", icon: CreditCard },
      { name: "Student Fees", href: "/student-fees", icon: FileText },
      { name: "Payments", href: "/payment-history", icon: History },
      { name: "Pending Fees", href: "/pending-fees", icon: FileText },
      { name: "Collection Report", href: "/collection-report", icon: DollarSign },
      { name: "Defaulters", href: "/defaulters", icon: AlertCircle },
    ],
  },
  {
    name: "Communication",
    icon: Megaphone,
    roles: ['institute_admin'],
    featureKey: 'communication',
    children: [
      { name: "Invitations", href: "/invitations", icon: Mail },
      { name: "Notifications", href: "/notifications", icon: Bell },
      { name: "Announcements", href: "/announcements", icon: Megaphone },
      { name: "Notification History", href: "/notification-history", icon: History },
    ],
  },
  {
    name: "Reports",
    icon: PieChart,
    roles: ['institute_admin', 'teacher'],
    featureKey: 'reports',
    children: [
      { name: "Student Reports", href: "/reports/students", icon: Users },
      { name: "Attendance Reports", href: "/reports/attendance", icon: CalendarCheck },
      { name: "Fee Reports", href: "/reports/fees", icon: DollarSign },
      { name: "Teacher Reports", href: "/reports/teachers", icon: UserCog },
      { name: "Examination Reports", href: "/reports/examinations", icon: GraduationCap },
      { name: "Parent Reports", href: "/reports/parents", icon: User },
      { name: "Class Reports", href: "/class-reports", icon: Users },
      { name: "Top Performers", href: "/top-performers", icon: Trophy },
      { name: "Progress Analytics", href: "/progress-analytics", icon: BarChart3 },
    ],
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    roles: ['institute_admin', 'teacher', 'parent', 'student'],
  },

  // ==========================================================
  // PARENT & STUDENT (additional)
  // ==========================================================
  {
    name: "Parent Dashboard",
    href: "/parent-dashboard",
    icon: Users,
    roles: ['parent'],
    featureKey: 'parent_portal',
  },
  {
    name: "Student Dashboard",
    href: "/student-dashboard",
    icon: GraduationCap,
    roles: ['student'],
    featureKey: 'student_portal',
  },

  // ==========================================================
  // TEACHER (additional – if not already covered)
  // ==========================================================
  {
    name: "Teacher Dashboard",
    href: "/teacher-dashboard",
    icon: LayoutDashboard,
    roles: ['teacher'],
    featureKey: 'staff',
  },

  // ==========================================================
  // OTHER
  // ==========================================================
  {
    name: "Leads",
    href: "/leads",
    icon: Filter,
    roles: ['institute_admin'],
    featureKey: 'leads',
  },
  {
    name: "Notification Preferences",
    href: "/notification-preferences",
    icon: Settings,
    roles: ['institute_admin', 'teacher', 'parent', 'student'],
    featureKey: 'notifications',
  },
];