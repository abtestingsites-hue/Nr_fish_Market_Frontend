import React, { useEffect, useState } from 'react';
import { useAppContext } from '../../Context/AppContext';
import toast from 'react-hot-toast';
import {
  BarChart3,
  Calendar,
  Download,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  IndianRupee,
  PackageOpen,
  PackageCheck,
} from 'lucide-react';

const formatDate = (val) => {
  if (!val) return '-';
  return new Date(val).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const SalesReports = () => {
  const { axios, currency } = useAppContext();
  const today = new Date().toISOString().split('T')[0];

  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/api/report/list');
      if (data.success) {
        setReports(data.reports || []);
        if (data.reports?.length > 0 && !selectedReport) {
          setSelectedReport(data.reports[0]);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerateCustom = async (e) => {
    e.preventDefault();
    try {
      setGenerating(true);
      const { data } = await axios.post('/api/report/generate', {
        startDate,
        endDate,
        reportType: 'custom',
      });
      if (data.success && data.report) {
        toast.success('Custom report generated');
        setSelectedReport(data.report);
        setReports((prev) => [data.report, ...prev]);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  const handleExportCSV = () => {
    if (!selectedReport) return;
    const rows = [
      ['NR Fish Market - Sales & Stock Report'],
      ['Report Date', formatDate(selectedReport.report_date)],
      ['Type', selectedReport.report_type],
      ['Range', `${formatDate(selectedReport.start_date)} to ${formatDate(selectedReport.end_date)}`],
      ['Total Orders', selectedReport.total_orders],
      ['Total Turnover', selectedReport.total_turnover],
      ['Total Profit', selectedReport.total_profit],
      [],
      ['Product', 'Category', 'Weight', 'Opening Stock', 'Sold Qty', 'Closing Stock', 'Turnover', 'Profit'],
    ];

    const openMap = new Map(
      (selectedReport.opening_stock || []).map((o) => [String(o.product_id), o.opening_qty])
    );
    const salesMap = new Map(
      (selectedReport.sales_breakdown || []).map((s) => [String(s.product_id), s])
    );

    (selectedReport.closing_stock || []).forEach((c) => {
      const pid = String(c.product_id);
      const sale = salesMap.get(pid);
      rows.push([
        c.name,
        c.category,
        c.weight,
        openMap.get(pid) ?? 0,
        c.sold_qty ?? 0,
        c.closing_qty ?? 0,
        sale?.turnover ?? 0,
        sale?.profit ?? 0,
      ]);
    });

    const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nr-fish-report-${selectedReport.report_date || today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-3 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-sky-600" />
            Daily &amp; Custom Sales Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Auto-generated daily at 11:59 PM IST • Opening stock synced at 5:00 AM IST &amp; on admin stock updates
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchReports}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {selectedReport && (
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      {/* Custom Report Generator */}
      <form
        onSubmit={handleGenerateCustom}
        className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            required
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-2 flex gap-2">
          <button
            type="submit"
            disabled={generating}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-700 text-white disabled:opacity-60"
          >
            <Calendar className="w-4 h-4" />
            {generating ? 'Generating...' : 'Generate Custom Report'}
          </button>
        </div>
      </form>

      {/* KPI Cards */}
      {selectedReport && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Total Orders</span>
              <ShoppingBag className="w-4 h-4 text-sky-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">{selectedReport.total_orders}</p>
            <p className="text-xs text-slate-400 mt-1">
              {formatDate(selectedReport.start_date)} – {formatDate(selectedReport.end_date)}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Today&apos;s Turnover</span>
              <IndianRupee className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {currency}{Number(selectedReport.total_turnover || 0).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-400 mt-1">Gross order revenue</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Total Profit</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {currency}{Number(selectedReport.total_profit || 0).toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-400 mt-1">Net margin on items sold</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Report Mode</span>
              <PackageCheck className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-lg font-bold text-slate-900 mt-1 capitalize">
              {selectedReport.report_type === 'auto' ? 'Auto (11:59 PM)' : 'Custom Report'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Generated {formatDate(selectedReport.generated_at)}
            </p>
          </div>
        </div>
      )}

      {/* Stock & Sales Table */}
      {selectedReport && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 flex items-center gap-2">
              <PackageOpen className="w-4 h-4 text-sky-600" />
              Opening Stock (5:00 AM) vs Closing Stock (11:59 PM) &amp; Sales
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Product</th>
                  <th className="px-4 py-2.5 font-semibold">Category</th>
                  <th className="px-4 py-2.5 font-semibold">Weight</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Opening Stock</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Sold</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Closing Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(selectedReport.closing_stock || []).map((item, idx) => {
                  const openItem = (selectedReport.opening_stock || []).find(
                    (o) => String(o.product_id) === String(item.product_id)
                  );
                  return (
                    <tr key={item.product_id || idx} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-medium text-slate-900">{item.name}</td>
                      <td className="px-4 py-2.5 text-slate-600">{item.category || '-'}</td>
                      <td className="px-4 py-2.5 text-slate-600">{item.weight || '-'}</td>
                      <td className="px-4 py-2.5 text-right font-medium text-slate-800">
                        {openItem?.opening_qty ?? 0}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-sky-700">
                        {item.sold_qty ?? 0}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-emerald-700">
                        {item.closing_qty ?? 0}
                      </td>
                    </tr>
                  );
                })}
                {(!selectedReport.closing_stock || selectedReport.closing_stock.length === 0) && (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                      No product stock data recorded for this report.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Saved Reports History */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="text-sm sm:text-base font-semibold text-slate-900">Saved Reports History</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {reports.map((rep) => (
            <button
              key={rep.id}
              onClick={() => setSelectedReport(rep)}
              className={`w-full text-left px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 hover:bg-slate-50 transition ${
                selectedReport?.id === rep.id ? 'bg-sky-50/70' : ''
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {formatDate(rep.report_date)}{' '}
                  <span className="ml-2 inline-block px-2 py-0.5 text-[11px] rounded-full bg-slate-100 text-slate-700 uppercase">
                    {rep.report_type}
                  </span>
                </p>
                <p className="text-xs text-slate-500">
                  {formatDate(rep.start_date)} – {formatDate(rep.end_date)}
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs sm:text-sm">
                <span className="text-slate-600">{rep.total_orders} orders</span>
                <span className="font-semibold text-slate-900">
                  {currency}{Number(rep.total_turnover || 0).toLocaleString('en-IN')}
                </span>
                <span className="font-semibold text-emerald-700">
                  +{currency}{Number(rep.total_profit || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </button>
          ))}
          {reports.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-slate-400">
              No reports generated yet. Use &ldquo;Generate Custom Report&rdquo; above or wait for the 11:59 PM auto-report.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalesReports;
