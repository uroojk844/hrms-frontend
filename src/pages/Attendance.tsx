import { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchAttendance, markAttendance, setSelectedDate } from '@/store/slices/attendanceSlice';
import { fetchEmployees, selectDepartments } from '@/store/slices/employeesSlice';

export function AttendanceView() {
  const dispatch = useAppDispatch();

  const employees = useAppSelector(s => s.employees.items);
  const records = useAppSelector(s => s.attendance.records);
  const selectedDate = useAppSelector(s => s.attendance.selectedDate);
  const status = useAppSelector(s => s.attendance.status);
  const updatingId = useAppSelector(s => s.attendance.updatingEmployeeId);
  const error = useAppSelector(s => s.attendance.error);
  const existingDepartments = useAppSelector(selectDepartments);

  const [deptFilter, setDeptFilter] = useState('');


  // Fetch employees once on mount
  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  // Re-fetch attendance whenever the date changes
  useEffect(() => {
    dispatch(fetchAttendance(selectedDate));
  }, [dispatch, selectedDate]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSelectedDate(e.target.value));
  };

  const handleMark = (employeeId: string, markStatus: 'Present' | 'Absent') => {
    dispatch(markAttendance({ employeeId, date: selectedDate, status: markStatus }));
  };

  const getEmployeeStatus = (empId: string) =>
    records.find(a => a.employee_id === empId)?.status;

  const isLoading = status === 'loading';

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Daily Attendance</h2>
          <p className="text-muted-foreground opacity-80 mt-1">
            Mark employee availability for specific dates.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 bg-background border rounded-md p-1 pl-3 shadow-sm">
          <div className="flex items-center gap-2 pr-2 border-r">
            <label className="text-sm font-medium text-muted-foreground whitespace-nowrap">Date:</label>
            <Input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              className="w-auto border-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none bg-transparent h-8"
              disabled={isLoading}
            />
          </div>
          <div className="flex items-center gap-2 pl-1">
            <label className="text-sm font-medium text-muted-foreground whitespace-nowrap">Dept:</label>
            <Select
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              placeholder="All"
              className="w-32 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none bg-transparent h-8 p-0"
              disabled={isLoading}
            >
              {existingDepartments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {error && (
        <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md px-4 py-2">
          ⚠️ {error}
        </div>
      )}

      <Card className="overflow-hidden border-primary/10 shadow-sm">
        <div className="bg-muted/30 px-6 py-3 border-b flex justify-between items-center">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Employee List
          </h3>
          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full font-semibold">
            {records.length} / {employees.length} Marked
          </span>
        </div>

        <div className="divide-y max-h-[650px] overflow-auto">
          {employees.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center">
              <ShieldAlert className="h-10 w-10 text-muted-foreground opacity-20 mb-4" />
              <p className="text-lg font-medium">No Employees Found</p>
              <p className="text-muted-foreground">
                Add employees in the directory before marking attendance.
              </p>
            </div>
          ) : (
            employees
              .filter(emp => !deptFilter || emp.department === deptFilter)
              .map(emp => {
                const empStatus = getEmployeeStatus(emp.id);
                const isUpdating = updatingId === emp.id;

              return (
                <CardContent
                  key={emp.id}
                  className={`p-4 flex flex-col md:flex-row items-center justify-between transition-all ${
                    empStatus ? 'bg-background' : 'bg-muted/5 hover:bg-muted/20'
                  }`}
                >
                  <div className="flex flex-col gap-1 w-full md:w-auto mb-4 md:mb-0">
                    <div className="font-medium flex items-center gap-2">
                      {emp.full_name}
                      {empStatus === 'Present' && <ShieldCheck className="h-4 w-4 text-green-500" />}
                      {empStatus === 'Absent' && <ShieldAlert className="h-4 w-4 text-destructive" />}
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      <span className="bg-primary/5 text-primary text-[10px] uppercase font-bold px-1.5 py-0.5 rounded">
                        {emp.employee_id}
                      </span>
                      <span>•</span>
                      <span>{emp.department}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 w-full md:w-auto relative">
                    {isUpdating && (
                      <div className="absolute inset-0 bg-background/50 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-md">
                        <div className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                      </div>
                    )}
                    <Button
                      variant={empStatus === 'Present' ? 'default' : 'outline'}
                      className={
                        empStatus === 'Present'
                          ? 'bg-green-600 hover:bg-green-700 text-white shadow-sm'
                          : 'hover:bg-green-50 hover:text-green-600 hover:border-green-200'
                      }
                      onClick={() => handleMark(emp.id, 'Present')}
                      disabled={isUpdating}
                      size="sm"
                    >
                      Present
                    </Button>
                    <Button
                      variant={empStatus === 'Absent' ? 'destructive' : 'outline'}
                      className={
                        empStatus === 'Absent'
                          ? 'shadow-sm'
                          : 'hover:bg-red-50 hover:text-destructive hover:border-red-200'
                      }
                      onClick={() => handleMark(emp.id, 'Absent')}
                      disabled={isUpdating}
                      size="sm"
                    >
                      Absent
                    </Button>
                  </div>
                </CardContent>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}
