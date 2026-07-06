import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Skeleton } from '../components/ui/skeleton';
import { Receipt, AlertCircle, DollarSign, Users } from 'lucide-react';
import { useStudents } from '../hooks/useStudents';
import { useRecentPayments, useFeeStructures, usePendingFees } from '../hooks/useFees';
import { useAuthStore } from '../store/authStore';

export function Fees() {
  const profile = useAuthStore((state) => state.profile);
  const isAdmin = profile?.role === 'institute_admin';

  // Fetch real data
  const { data: students = [], isLoading: studentsLoading } = useStudents();
  const { data: recentPayments = [], isLoading: paymentsLoading } = useRecentPayments(10);
  const { data: feeStructures = [], isLoading: structuresLoading } = useFeeStructures({ isActive: true });
  const { data: pendingFees = [], isLoading: pendingLoading } = usePendingFees();

  // Compute defaulters: students with pending fees (balance > 0) or status 'Default'
  // We'll derive from pendingFees which already filters by balance > 0
  // Or we can compute from students with fee_status = 'Default'
  const defaulters = students.filter(s => s.fee_status === 'Default' || s.fee_status === 'Partial');

  // Get the total outstanding amount from pendingFees
  const totalOutstanding = pendingFees.reduce((sum, fee) => sum + fee.balance_amount, 0);

  const isLoading = studentsLoading || paymentsLoading || structuresLoading || pendingLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-36" />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fee Management</h1>
          <p className="text-muted-foreground">
            Total Outstanding: <span className="font-bold text-amber-600">₹{totalOutstanding.toLocaleString()}</span>
          </p>
        </div>
        {isAdmin && (
          <Link to="/student-fees">
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <Receipt className="h-4 w-4" /> Record Payment
            </Button>
          </Link>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{students.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Defaulters</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{defaulters.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">₹{totalOutstanding.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            {recentPayments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent payments.</p>
            ) : (
              <ul className="space-y-2">
                {recentPayments.slice(0, 5).map((payment) => {
                  const studentName = payment.student_fee?.student?.name || 'Unknown';
                  const feeName = payment.student_fee?.fee_structure?.fee_name || '';
                  return (
                    <li key={payment.id} className="flex justify-between border-b pb-2 text-sm">
                      <span>
                        {studentName}
                        <span className="text-muted-foreground text-xs ml-1">({payment.payment_mode})</span>
                      </span>
                      <span className="font-medium">₹{payment.amount.toLocaleString()}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Fee Defaulters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" /> Fee Defaulters
            </CardTitle>
          </CardHeader>
          <CardContent>
            {defaulters.length === 0 ? (
              <p className="text-sm text-muted-foreground">🎉 All clear!</p>
            ) : (
              <ul className="space-y-2">
                {defaulters.slice(0, 5).map((student) => {
                  // Calculate due amount (using total_fee - fee_paid if available, or from pendingFees)
                  const fee = pendingFees.find(f => f.student_id === student.id);
                  const dueAmount = fee ? fee.balance_amount : (student.total_fee - student.fee_paid || 0);
                  return (
                    <li key={student.id} className="flex justify-between border-b pb-2 text-sm">
                      <span>{student.name}</span>
                      <Badge variant="destructive">₹{dueAmount.toLocaleString()} due</Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Fee Structures */}
      <Card>
        <CardHeader>
          <CardTitle>Fee Structure (Batch-wise)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {feeStructures.length === 0 ? (
            <p className="text-sm text-muted-foreground">No fee structures defined.</p>
          ) : (
            feeStructures.slice(0, 5).map((fee) => (
              <p key={fee.id} className="text-sm">
                <strong>{fee.batch_id}:</strong> {fee.fee_name} - ₹{fee.total_amount.toLocaleString()}
                {fee.due_date && ` (Due: ${new Date(fee.due_date).toLocaleDateString()})`}
              </p>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}