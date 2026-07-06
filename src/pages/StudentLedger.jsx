import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Loader2, AlertCircle, RefreshCw, Download, ArrowLeft, Users } from 'lucide-react';
import { useStudentLedger } from '../hooks/useFees';             // <-- CORRECT
import { useStudents } from '../hooks/useStudents';              // <-- CORRECT
import { toast } from 'sonner';

export function StudentLedger() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: students = [] } = useStudents();
  const { data: ledger, isLoading, isError, refetch } = useStudentLedger(studentId);

  const student = students.find(s => s.id === studentId);

  const handleExport = () => {
    if (!ledger) return;
    const payments = ledger.payments || [];
    if (payments.length === 0) {
      toast.error('No payment records to export.');
      return;
    }
    const headers = ['Date', 'Fee', 'Amount', 'Mode', 'Reference', 'Remarks'];
    const rows = payments.map(p => [
      p.payment_date,
      p.student_fee_id, // we can't get fee name here easily, but we could
      p.amount,
      p.payment_mode,
      p.transaction_reference || '',
      p.remarks || ''
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `ledger-${student?.name || 'student'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported successfully!');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-600 font-medium">Failed to load student ledger.</p>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  if (!ledger) {
    return (
      <div className="text-center py-12">
        <Users className="h-12 w-12 mx-auto text-muted-foreground" />
        <p className="mt-2 text-lg font-medium">No data found</p>
        <p className="text-muted-foreground">Please select a valid student.</p>
      </div>
    );
  }

  const { fees, payments, summary } = ledger;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/student-fees')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Student Ledger</h1>
            <p className="text-muted-foreground">
              {student?.name} - {student?.batch}
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={payments.length === 0} className="gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Fee</CardTitle>
            <span className="text-lg font-bold">₹{summary.totalFee.toLocaleString()}</span>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
            <span className="text-lg font-bold text-green-600">₹{summary.totalPaid.toLocaleString()}</span>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <span className={`text-lg font-bold ${summary.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
              ₹{summary.balance.toLocaleString()}
            </span>
          </CardHeader>
        </Card>
      </div>

      {/* Fee Records */}
      <Card>
        <CardHeader>
          <CardTitle>Assigned Fees</CardTitle>
        </CardHeader>
        <CardContent>
          {fees.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">No fees assigned.</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fee Name</TableHead>
                    <TableHead>Academic Year</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Paid</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fees.map((fee) => (
                    <TableRow key={fee.id}>
                      <TableCell className="font-medium">{fee.fee_structure?.fee_name}</TableCell>
                      <TableCell>{fee.fee_structure?.academic_year}</TableCell>
                      <TableCell className="text-right">₹{fee.total_amount.toLocaleString()}</TableCell>
                      <TableCell className="text-right">₹{fee.amount_paid.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-bold">
                        ₹{fee.balance_amount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant={fee.payment_status === 'Paid' ? 'default' : 'secondary'}>
                          {fee.payment_status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payments */}
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">No payments recorded.</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Collected By</TableHead>
                    <TableHead>Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>{new Date(p.payment_date).toLocaleDateString()}</TableCell>
                      <TableCell>{p.payment_mode}</TableCell>
                      <TableCell>{p.transaction_reference || '-'}</TableCell>
                      <TableCell className="text-right font-medium">₹{p.amount.toLocaleString()}</TableCell>
                      <TableCell>{p.collected_by_profile?.full_name || 'System'}</TableCell>
                      <TableCell className="text-muted-foreground">{p.remarks || '-'}</TableCell>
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