import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, FileSpreadsheet, FileBarChart, Download, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PageHeader } from '@/components/PageHeader';
import { reportApi } from '@/api/reports';
import { downloadBlob } from '@/utils/format';
import type { ReportFilters } from '@/types/report';
import { toast } from 'sonner';

const formats = [
  { id: 'pdf', label: 'PDF', description: 'Portable document format, ideal for printing and sharing.', icon: FileText, color: 'text-red-600', bg: 'bg-red-500/10' },
  { id: 'excel', label: 'Excel', description: 'Spreadsheet format for data analysis and calculations.', icon: FileSpreadsheet, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
  { id: 'csv', label: 'CSV', description: 'Comma-separated values, compatible with any tool.', icon: FileBarChart, color: 'text-blue-600', bg: 'bg-blue-500/10' },
] as const;

export function ExportPage() {
  const [filters, setFilters] = useState<ReportFilters>({});
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExport = async (type: 'pdf' | 'excel' | 'csv') => {
    setExporting(type);
    try {
      const fn = type === 'pdf' ? reportApi.exportPdf : type === 'excel' ? reportApi.exportExcel : reportApi.exportCsv;
      const blob = await fn(filters);
      downloadBlob(blob, `money-manager-report.${type === 'excel' ? 'xlsx' : type}`);
      toast.success(`${type.toUpperCase()} exported successfully`);
    } catch {
      toast.error('Export failed. Please try again.');
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Export"
        description="Download your financial data in your preferred format"
        breadcrumbs={[{ label: 'Dashboard', href: '/app/dashboard' }, { label: 'Export' }]}
      />

      <Card>
        <CardContent className="p-5">
          <h3 className="text-sm font-medium">Date range (optional)</h3>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <Label htmlFor="startDate" className="text-xs">From</Label>
              <Input id="startDate" type="date" value={filters.startDate ?? ''} onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value || undefined }))} className="w-[180px]" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="endDate" className="text-xs">To</Label>
              <Input id="endDate" type="date" value={filters.endDate ?? ''} onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value || undefined }))} className="w-[180px]" />
            </div>
            <Button variant="ghost" size="sm" onClick={() => setFilters({})}>Clear</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {formats.map((f, i) => (
          <motion.div key={f.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="h-full transition-shadow hover:shadow-lg">
              <CardContent className="flex flex-col items-start p-6">
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${f.bg} ${f.color}`}>
                  <f.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{f.label}</h3>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{f.description}</p>
                <Button className="mt-6 w-full" onClick={() => handleExport(f.id)} disabled={exporting === f.id}>
                  {exporting === f.id ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Exporting...</>
                  ) : (
                    <><Download className="mr-2 h-4 w-4" /> Download {f.label}</>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
