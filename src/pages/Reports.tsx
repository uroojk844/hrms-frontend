import { useState, useEffect } from 'react';
import { format, subDays } from 'date-fns';
import { BarChart2, Users, TrendingUp, TrendingDown, Calendar, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchEmployees, selectDepartments } from '@/store/slices/employeesSlice';
import { fetchAttendanceSummary, fetchAttendanceByRange } from '@/store/slices/reportsSlice';

export function Reports() {
  const dispatch = useAppDispatch();
  const [activeTab, setActiveTab] = useState<'summary' | 'range'>('summary');
  const [deptFilter, setDeptFilter] = useState('');
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const summary = useAppSelector(s => s.reports.summary);
  const rangeData = useAppSelector(s => s.reports.rangeData);
  const summaryStatus = useAppSelector(s => s.reports.summaryStatus);
  const rangeStatus = useAppSelector(s => s.reports.rangeStatus);
  const existingDepartments = useAppSelector(selectDepartments);

  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  useEffect(() => {
    if (activeTab === 'summary') {
      dispatch(fetchAttendanceSummary(deptFilter || undefined));
    }
  }, [dispatch, activeTab, deptFilter]);

  const handleFetchRange = () => {
    dispatch(fetchAttendanceByRange({ start_date: startDate, end_date: endDate, department: deptFilter || undefined }));
  };

  useEffect(() => {
    if (activeTab === 'range') {
      handleFetchRange();
    }
  }, [activeTab]);

  const exportCSV = () => {
    const data = activeTab === 'summary'
      ? summary.map(r => `${r.full_name},${r.total_present},${r.total_absent}`)
      : rangeData.map(r => `${r.full_name},${r.date},${r.status}`);
    const headers = activeTab === 'summary'
      ? 'Name,Present,Absent'
      : 'Name,Date,Status';
    const csv = [headers, ...data].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${activeTab}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Reports</h2>
          <p className="text-muted-foreground opacity-80 mt-1">Attendance analytics and data exports.</p>
        </div>
        <Button onClick={exportCSV} variant="outline" className="flex items-center gap-2">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('summary')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
            activeTab === 'summary'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <span className="flex items-center gap-2"><Users className="h-4 w-4" /> Summary</span>
        </button>
        <button
          onClick={() => setActiveTab('range')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
            activeTab === 'range'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <span className="flex items-center gap-2"><Calendar className="h-4 w-4" /> Date Range</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-end">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Department</label>
          <Select
            value={deptFilter}
            onChange={e => setDeptFilter(e.target.value)}
            placeholder="All departments"
            className="w-48"
          >
            {existingDepartments.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </Select>
        </div>
        {activeTab === 'range' && (
          <>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">From</label>
              <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-40" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">To</label>
              <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-40" />
            </div>
            <Button onClick={handleFetchRange} className="flex items-center gap-2">
              <BarChart2 className="h-4 w-4" /> Generate
            </Button>
          </>
        )}
      </div>

      {/* Summary Tab */}
      {activeTab === 'summary' && (
        <div className="space-y-4">
          {summaryStatus === 'loading' ? (
            <div className="text-center py-12 text-muted-foreground">Loading summary...</div>
          ) : summary.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">No data available.</div>
          ) : (
            <>
              {/* Overview cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {summary.map(emp => {
                  const total = emp.total_present + emp.total_absent;
                  const rate = total > 0 ? Math.round((emp.total_present / total) * 100) : 0;
                  return (
                    <Card key={emp.employee_id} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium truncate">{emp.full_name}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="text-3xl font-bold text-primary">{rate}%</div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-green-500 h-2 rounded-full transition-all"
                            style={{ width: `${rate}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span className="flex items-center gap-1 text-green-600">
                            <TrendingUp className="h-3 w-3" /> {emp.total_present} Present
                          </span>
                          <span className="flex items-center gap-1 text-destructive">
                            <TrendingDown className="h-3 w-3" /> {emp.total_absent} Absent
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {/* Table */}
              <Card className="overflow-hidden">
                <div className="bg-muted/30 px-6 py-3 border-b">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Detailed Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/10">
                        <th className="text-left px-6 py-3 font-medium text-muted-foreground">Employee</th>
                        <th className="text-center px-4 py-3 font-medium text-muted-foreground">Present</th>
                        <th className="text-center px-4 py-3 font-medium text-muted-foreground">Absent</th>
                        <th className="text-center px-4 py-3 font-medium text-muted-foreground">Total Days</th>
                        <th className="text-center px-4 py-3 font-medium text-muted-foreground">Attendance %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {summary.map(emp => {
                        const total = emp.total_present + emp.total_absent;
                        const rate = total > 0 ? Math.round((emp.total_present / total) * 100) : 0;
                        return (
                          <tr key={emp.employee_id} className="hover:bg-muted/10 transition-colors">
                            <td className="px-6 py-3 font-medium">{emp.full_name}</td>
                            <td className="px-4 py-3 text-center">
                              <span className="inline-block bg-green-100 text-green-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                                {emp.total_present}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className="inline-block bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                                {emp.total_absent}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center text-muted-foreground">{total}</td>
                            <td className="px-4 py-3 text-center">
                              <span className={`font-semibold ${rate >= 75 ? 'text-green-600' : rate >= 50 ? 'text-yellow-600' : 'text-destructive'}`}>
                                {rate}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </div>
      )}

      {/* Date Range Tab */}
      {activeTab === 'range' && (
        <Card className="overflow-hidden">
          <div className="bg-muted/30 px-6 py-3 border-b flex justify-between items-center">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Range Records
            </h3>
            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-semibold">
              {rangeData.length} entries
            </span>
          </div>
          {rangeStatus === 'loading' ? (
            <div className="p-12 text-center text-muted-foreground">Loading...</div>
          ) : rangeData.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              No attendance records for selected range. Click <strong>Generate</strong> to load.
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[550px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-background border-b z-10">
                  <tr>
                    <th className="text-left px-6 py-3 font-medium text-muted-foreground">Employee</th>
                    <th className="text-center px-4 py-3 font-medium text-muted-foreground">Date</th>
                    <th className="text-center px-4 py-3 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rangeData.map((record, i) => (
                    <tr key={i} className="hover:bg-muted/10 transition-colors">
                      <td className="px-6 py-3 font-medium">{record.full_name}</td>
                      <td className="px-4 py-3 text-center text-muted-foreground">
                        {new Date(record.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          record.status === 'Present'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
