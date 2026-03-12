import { useEffect } from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Users, UserCheck, UserMinus, BarChart4 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import { fetchAttendance } from '@/store/slices/attendanceSlice';
import { useNavigate } from 'react-router-dom';

export function Dashboard() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const employees = useAppSelector(s => s.employees.items);
  const employeeStatus = useAppSelector(s => s.employees.status);
  const records = useAppSelector(s => s.attendance.records);
  const attendanceStatus = useAppSelector(s => s.attendance.status);

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    dispatch(fetchEmployees());
    dispatch(fetchAttendance(today));
  }, [dispatch, today]);

  const isLoading = employeeStatus === 'loading' || attendanceStatus === 'loading';

  // Count all records including optimistic temp ones for live stats
  const presentToday = records.filter(r => r.status === 'Present').length;
  const absentToday = records.filter(r => r.status === 'Absent').length;
  const totalEmployees = employees.length;

  if (isLoading && totalEmployees === 0)
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Loading dashboard...
      </div>
    );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dashboard Overview</h2>
        <p className="text-muted-foreground opacity-80 mt-1">Snapshot of HR metrics as of today.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEmployees}</div>
            <p className="text-xs text-muted-foreground mt-1">Active across all teams</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present Today</CardTitle>
            <UserCheck className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{presentToday}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalEmployees > 0 ? Math.round((presentToday / totalEmployees) * 100) : 0}%
              attendance rate
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absent Today</CardTitle>
            <UserMinus className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{absentToday}</div>
            <p className="text-xs text-muted-foreground mt-1">Employees not available</p>
          </CardContent>
        </Card>

        <Card
          className="bg-primary text-primary-foreground hover:shadow-lg transition-shadow cursor-pointer"
          onClick={() => navigate('/attendance')}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-primary-foreground">
              Mark Attendance
            </CardTitle>
            <BarChart4 className="h-5 w-5 opacity-90" />
          </CardHeader>
          <CardContent>
            <p className="text-sm opacity-90 mt-2">
              {records.length} / {totalEmployees} marked today →
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
