export interface Employee {
  id: string;
  employee_id: string;
  full_name: string;
  email: string;
  department: string;
  created_at: string;
  updated_at: string;
}

export interface Attendance {
  id: string;
  employee_id: string;
  date: string;
  status: 'Present' | 'Absent';
  created_at: string;
  updated_at: string;
}

export interface AttendanceSummary {
  employee_id: string;
  full_name: string;
  total_present: number;
  total_absent: number;
}

export interface AttendanceByRangeItem {
  full_name: string;
  date: string;
  status: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  count: number;
  data: T[];
}
