import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { RootLayout } from './components/layout/RootLayout';
import { ProtectedRoute } from './components/ProtectedRoute';

// Auth pages
import { Login } from './pages/Login';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';

// Core modules
import { Dashboard } from './pages/Dashboard';
import { Students } from './pages/Students';
import { Attendance } from './pages/Attendance';
import { Fees } from './pages/Fees';
import { Leads } from './pages/Leads';
import { Settings } from './pages/Settings';

// Fee Management
import { FeeDashboard } from './pages/FeeDashboard';
import { FeeStructures } from './pages/FeeStructures';
import { StudentFees } from './pages/StudentFees';
import { PaymentHistory } from './pages/PaymentHistory';
import { PendingFeesReport } from './pages/PendingFeesReport';
import { CollectionReport } from './pages/CollectionReport';
import { DefaultersReport } from './pages/DefaultersReport';

// Teacher & Staff
import { TeacherDashboard } from './pages/TeacherDashboard';
import { TeacherList } from './pages/TeacherList';
import { TeacherProfile } from './pages/TeacherProfile';
import { TeacherAttendance } from './pages/TeacherAttendance';
import { TeacherAttendanceReport } from './pages/TeacherAttendanceReport';
import { TeacherWorkloadReport } from './pages/TeacherWorkloadReport';
import { SubjectAllocationReport } from './pages/SubjectAllocationReport';
import { TeacherPerformanceSummary } from './pages/TeacherPerformanceSummary';

// Examination
import { ExaminationDashboard } from './pages/ExaminationDashboard';
import { SubjectManagement } from './pages/SubjectManagement';
import { ExamManagement } from './pages/ExamManagement';
import { ExamSubjectAssignment } from './pages/ExamSubjectAssignment';
import { MarksEntry } from './pages/MarksEntry';
import { StudentResults } from './pages/StudentResults';
import { ReportCard } from './pages/ReportCard';
import { StudentResultReport } from './pages/StudentResultReport';
import { ClassResultReport } from './pages/ClassResultReport';
import { SubjectPerformanceReport } from './pages/SubjectPerformanceReport';
import { TopPerformersReport } from './pages/TopPerformersReport';
import { ProgressAnalytics } from './pages/ProgressAnalytics';

// Parent & Student
import { ParentDashboard } from './pages/ParentDashboard';
import { StudentDashboard } from './pages/StudentDashboard';

// Communication
import { InvitationManagement } from './pages/InvitationManagement';
import { AcceptInvitation } from './pages/AcceptInvitation';
import { NotificationCenter } from './pages/NotificationCenter';
import { AnnouncementCenter } from './pages/AnnouncementCenter';
import { NotificationPreferences } from './pages/NotificationPreferences';
import { NotificationHistory } from './pages/NotificationHistory';

// Reports (Phase 9)
import { Reports } from './pages/Reports';
import { StudentReport } from './pages/reports/StudentReport';
import { AttendanceReport } from './pages/reports/AttendanceReport';
// Add other report pages as they are created

// Super Admin
import { SuperAdminDashboard } from './pages/SuperAdminDashboard';
import { InstituteList } from './pages/InstituteList';
import { InstituteDetails } from './pages/InstituteDetails';
import { CreateInstitute } from './pages/CreateInstitute';
import { EditInstitute } from './pages/EditInstitute';
import { FeatureFlags } from './pages/FeatureFlags';

// Billing (Super Admin)
import { BillingDashboard } from './pages/billing/BillingDashboard';
import { PlanManagement } from './pages/billing/PlanManagement';
import { PlanForm } from './pages/billing/PlanForm';
import { SubscriptionList } from './pages/billing/SubscriptionList';
import { InvoiceList } from './pages/billing/InvoiceList';
import { CouponManagement } from './pages/billing/CouponManagement';

// Placeholder for missing pages
import { ComingSoon } from './pages/ComingSoon';

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/accept-invitation" element={<AcceptInvitation />} />

          {/* Protected routes (authenticated users) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<RootLayout />}>
              {/* Core ERP */}
              <Route index element={<Dashboard />} />
              <Route path="students" element={<Students />} />
              <Route path="parents" element={<ComingSoon />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="teachers" element={<TeacherList />} />
              <Route path="teachers/:id" element={<TeacherProfile />} />
              <Route path="staff" element={<ComingSoon />} />
              <Route path="examination-dashboard" element={<ExaminationDashboard />} />
              <Route path="homework" element={<ComingSoon />} />
              <Route path="timetable" element={<ComingSoon />} />

              {/* Fee Management */}
              <Route path="fee-dashboard" element={<FeeDashboard />} />
              <Route path="fee-structures" element={<FeeStructures />} />
              <Route path="student-fees" element={<StudentFees />} />
              <Route path="payment-history" element={<PaymentHistory />} />
              <Route path="pending-fees" element={<PendingFeesReport />} />
              <Route path="collection-report" element={<CollectionReport />} />
              <Route path="defaulters" element={<DefaultersReport />} />

              {/* Teacher & Staff Reports */}
              <Route path="teacher-dashboard" element={<TeacherDashboard />} />
              <Route path="teacher-attendance" element={<TeacherAttendance />} />
              <Route path="teacher-attendance-report" element={<TeacherAttendanceReport />} />
              <Route path="teacher-workload-report" element={<TeacherWorkloadReport />} />
              <Route path="subject-allocation-report" element={<SubjectAllocationReport />} />
              <Route path="teacher-performance-summary" element={<TeacherPerformanceSummary />} />

              {/* Examination */}
              <Route path="subjects" element={<SubjectManagement />} />
              <Route path="exams" element={<ExamManagement />} />
              <Route path="exams/:examId/assign" element={<ExamSubjectAssignment />} />
              <Route path="marks-entry" element={<MarksEntry />} />
              <Route path="results" element={<StudentResults />} />
              <Route path="report-card/:studentId/:examId" element={<ReportCard />} />

              {/* Examination Reports */}
              <Route path="student-reports" element={<StudentResultReport />} />
              <Route path="class-reports" element={<ClassResultReport />} />
              <Route path="subject-reports" element={<SubjectPerformanceReport />} />
              <Route path="top-performers" element={<TopPerformersReport />} />
              <Route path="progress-analytics" element={<ProgressAnalytics />} />

              {/* Parent & Student */}
              <Route path="parent-dashboard" element={<ParentDashboard />} />
              <Route path="student-dashboard" element={<StudentDashboard />} />

              {/* Communication */}
              <Route path="invitations" element={<InvitationManagement />} />
              <Route path="notifications" element={<NotificationCenter />} />
              <Route path="announcements" element={<AnnouncementCenter />} />
              <Route path="notification-preferences" element={<NotificationPreferences />} />
              <Route path="notification-history" element={<NotificationHistory />} />

              {/* Reports Hub */}
              <Route path="reports" element={<Reports />} />
              <Route path="reports/students" element={<StudentReport />} />
              <Route path="reports/attendance" element={<AttendanceReport />} />
              <Route path="reports/fees" element={<ComingSoon />} />
              <Route path="reports/teachers" element={<ComingSoon />} />
              <Route path="reports/examinations" element={<ComingSoon />} />
              <Route path="reports/parents" element={<ComingSoon />} />

              {/* Super Admin */}
              <Route path="super-admin" element={<SuperAdminDashboard />} />
              <Route path="super-admin/institutes" element={<InstituteList />} />
              <Route path="super-admin/institutes/:id" element={<InstituteDetails />} />
              <Route path="super-admin/institutes/new" element={<CreateInstitute />} />
              <Route path="super-admin/institutes/:id/edit" element={<EditInstitute />} />
              <Route path="super-admin/users" element={<ComingSoon />} />
              <Route path="super-admin/audit" element={<ComingSoon />} />
              <Route path="super-admin/settings" element={<ComingSoon />} />
              <Route path="feature-flags" element={<FeatureFlags />} />

              {/* Billing */}
              <Route path="super-admin/billing" element={<BillingDashboard />} />
              <Route path="super-admin/plans" element={<PlanManagement />} />
              <Route path="super-admin/plans/new" element={<PlanForm />} />
              <Route path="super-admin/plans/:id/edit" element={<PlanForm />} />
              <Route path="super-admin/subscriptions" element={<SubscriptionList />} />
              <Route path="super-admin/invoices" element={<InvoiceList />} />
              <Route path="super-admin/coupons" element={<CouponManagement />} />

              {/* Super Admin Reports */}
              <Route path="reports/platform" element={<ComingSoon />} />
              <Route path="reports/revenue" element={<ComingSoon />} />
              <Route path="reports/usage" element={<ComingSoon />} />

              {/* Other */}
              <Route path="leads" element={<Leads />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
    </>
  );
}

export default App;