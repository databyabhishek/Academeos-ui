import { Button } from '../ui/button';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { toast } from 'sonner';

export function ReportExportButtons({ data, filename = 'report' }) {
  const handleExportCSV = () => {
    if (!data || data.length === 0) {
      toast.error('No data to export.');
      return;
    }
    // Simple CSV export – can be enhanced
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).join(',')).join('\n');
    const csv = `${headers}\n${rows}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('CSV exported.');
  };

  const handleExportExcel = () => {
    toast.info('Excel export coming soon.');
  };

  const handleExportPDF = () => {
    toast.info('PDF export coming soon.');
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-1">
        <FileText className="h-4 w-4" /> CSV
      </Button>
      <Button variant="outline" size="sm" onClick={handleExportExcel} className="gap-1">
        <FileSpreadsheet className="h-4 w-4" /> Excel
      </Button>
      <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-1">
        <Download className="h-4 w-4" /> PDF
      </Button>
    </div>
  );
}