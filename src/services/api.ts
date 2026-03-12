import axios from "axios";
import {
  type Employee,
  type Attendance,
  type AttendanceSummary,
  type AttendanceByRangeItem,
  type ApiResponse,
  type PaginatedResponse,
} from "@/types";

// Connect to backend which runs default on 8000
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const api = {
  // Employees
  getEmployees: (department?: string) =>
    apiClient.get<PaginatedResponse<Employee>>("/employees", {
      params: { department },
    }),
  getEmployee: (id: string) =>
    apiClient.get<ApiResponse<Employee>>(`/employees/${id}`),
  createEmployee: (data: Partial<Employee>) =>
    apiClient.post<ApiResponse<Employee>>("/employees", data),
  updateEmployee: (id: string, data: Partial<Employee>) =>
    apiClient.put<ApiResponse<Employee>>(`/employees/${id}`, data),
  deleteEmployee: (id: string) => apiClient.delete(`/employees/${id}`),

  // Attendance
  getAttendanceList: (params?: {
    employee_id?: string;
    date?: string;
    start_date?: string;
    end_date?: string;
    status?: string;
  }) => apiClient.get<PaginatedResponse<Attendance>>("/attendance", { params }),
  createAttendance: (data: {
    employee_id: string;
    date: string;
    status: string;
  }) => apiClient.post<ApiResponse<Attendance>>("/attendance", data),
  updateAttendance: (id: string, status: string) =>
    apiClient.put<ApiResponse<Attendance>>(`/attendance/${id}`, { status }),
  deleteAttendance: (id: string) => apiClient.delete(`/attendance/${id}`),

  // Reports
  getAttendanceSummary: (department?: string) =>
    apiClient.get<PaginatedResponse<AttendanceSummary>>(
      "/reports/attendance-summary",
      { params: { department } },
    ),
  getAttendanceByRange: (
    start_date: string,
    end_date: string,
    employee_id?: string,
    department?: string,
  ) =>
    apiClient.get<PaginatedResponse<AttendanceByRangeItem>>(
      "/reports/attendance-by-range",
      {
        params: { start_date, end_date, employee_id, department },
      },
    ),
};
