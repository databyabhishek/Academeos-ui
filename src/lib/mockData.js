export const mockStudents = [
  { id: "S001", name: "Aarav Sharma", batch: "Math - Class 10", feePaid: 12000, totalFee: 15000, status: "Partial", attendance: 92, guardian: "+91 98765 43210" },
  { id: "S002", name: "Priya Patel", batch: "Science - Class 9", feePaid: 15000, totalFee: 15000, status: "Paid", attendance: 88, guardian: "+91 98765 43211" },
  { id: "S003", name: "Rohit Singh", batch: "English - Class 8", feePaid: 5000, totalFee: 12000, status: "Default", attendance: 45, guardian: "+91 98765 43212" },
  { id: "S004", name: "Sneha Reddy", batch: "Math - Class 10", feePaid: 15000, totalFee: 15000, status: "Paid", attendance: 95, guardian: "+91 98765 43213" },
  { id: "S005", name: "Vikram Jain", batch: "Science - Class 9", feePaid: 8000, totalFee: 15000, status: "Partial", attendance: 70, guardian: "+91 98765 43214" },
];

export const mockAttendance = [
  { date: "2026-06-17", batch: "Math - Class 10", present: 18, absent: 4, total: 22 },
  { date: "2026-06-18", batch: "Math - Class 10", present: 20, absent: 2, total: 22 },
  { date: "2026-06-19", batch: "Science - Class 9", present: 15, absent: 5, total: 20 },
  { date: "2026-06-20", batch: "English - Class 8", present: 12, absent: 3, total: 15 },
];

// New: Weekly attendance for charts
export const weeklyAttendance = [
  { day: "Mon", present: 85 },
  { day: "Tue", present: 78 },
  { day: "Wed", present: 92 },
  { day: "Thu", present: 88 },
  { day: "Fri", present: 95 },
  { day: "Sat", present: 70 },
  { day: "Sun", present: 0 },
];

// New: Recent absentees
export const recentAbsentees = [
  { name: "Rohit Singh", batch: "English - Class 8", date: "2026-06-25", reason: "Sick" },
  { name: "Aarav Sharma", batch: "Math - Class 10", date: "2026-06-24", reason: "Uninformed" },
  { name: "Vikram Jain", batch: "Science - Class 9", date: "2026-06-24", reason: "Family event" },
];

export const mockTransactions = [
  { id: "TXN-001", student: "Aarav Sharma", amount: 5000, date: "2026-06-20", mode: "UPI", receipt: "#R-001" },
  { id: "TXN-002", student: "Priya Patel", amount: 15000, date: "2026-06-18", mode: "Cash", receipt: "#R-002" },
  { id: "TXN-003", student: "Sneha Reddy", amount: 10000, date: "2026-06-15", mode: "Bank Transfer", receipt: "#R-003" },
];

export const mockLeads = [
  { id: "L001", name: "Sunita Coaching", contact: "+91 99887 76655", source: "Google Ads", status: "New", interest: "Maths & Science" },
  { id: "L002", name: "Little Genius Academy", contact: "+91 88776 65544", source: "Referral", status: "Contacted", interest: "Full Program" },
  { id: "L003", name: "Future Stars Tuition", contact: "+91 77665 54433", source: "Facebook", status: "Qualified", interest: "English & GK" },
  { id: "L004", name: "Bright Minds", contact: "+91 66554 43322", source: "Walk-in", status: "Converted", interest: "All Subjects" },
];

export const mockRevenue = {
  monthly: [
    { month: "Jan", revenue: 45000 },
    { month: "Feb", revenue: 52000 },
    { month: "Mar", revenue: 48000 },
    { month: "Apr", revenue: 61000 },
    { month: "May", revenue: 58000 },
    { month: "Jun", revenue: 72000 },
  ],
  mrr: 82000,
  growth: 12.5,
  churn: 2.3,
};

// New: Top batches
export const topBatches = [
  { name: "Math - Class 10", students: 22, avgScore: 89 },
  { name: "Science - Class 9", students: 20, avgScore: 82 },
  { name: "English - Class 8", students: 15, avgScore: 76 },
];