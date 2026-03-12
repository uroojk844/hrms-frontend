import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { api } from '@/services/api';
import { type Attendance } from '@/types';
import { format } from 'date-fns';

interface AttendanceState {
  records: Attendance[];
  selectedDate: string;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  updatingEmployeeId: string | null;
  error: string | null;
}

const initialState: AttendanceState = {
  records: [],
  selectedDate: format(new Date(), 'yyyy-MM-dd'),
  status: 'idle',
  updatingEmployeeId: null,
  error: null,
};

export const fetchAttendance = createAsyncThunk(
  'attendance/fetchByDate',
  async (date: string) => {
    const res = await api.getAttendanceList({ date });
    return { date, records: res.data.data };
  }
);

export const markAttendance = createAsyncThunk(
  'attendance/mark',
  async (
    { employeeId, date, status }: { employeeId: string; date: string; status: 'Present' | 'Absent' },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.createAttendance({ employee_id: employeeId, date, status });
      return res.data.data;
    } catch (error: any) {
      const message = error?.response?.data?.detail || error?.message || 'Failed to mark attendance';
      console.error('markAttendance error:', message, error?.response?.data);
      return rejectWithValue(message);
    }
  }
);

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    setSelectedDate: (state, action: PayloadAction<string>) => {
      state.selectedDate = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendance.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.selectedDate = action.payload.date;
        // Only overwrite records if no mark operation is in flight
        // to avoid wiping optimistic state
        if (!state.updatingEmployeeId) {
          state.records = action.payload.records;
        }
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Failed to fetch';
      })
      // Optimistic update when marking starts
      .addCase(markAttendance.pending, (state, action) => {
        const { employeeId, date, status } = action.meta.arg;
        state.updatingEmployeeId = employeeId;
        // Apply optimistic update
        const existingIdx = state.records.findIndex(a => a.employee_id === employeeId);
        if (existingIdx >= 0) {
          state.records[existingIdx] = { ...state.records[existingIdx], status };
        } else {
          state.records.push({
            id: 'temp_' + employeeId,
            employee_id: employeeId,
            date,
            status,
            created_at: '',
            updated_at: '',
          });
        }
      })
      .addCase(markAttendance.fulfilled, (state, action) => {
        state.updatingEmployeeId = null;
        // Use the original employeeId (from action arg) for reliable lookup
        // since API response UUID format may differ subtly
        const { employeeId } = action.meta.arg;
        const record = action.payload;
        const idx = state.records.findIndex(a => a.employee_id === employeeId);
        if (idx >= 0) {
          state.records[idx] = { ...record, employee_id: employeeId };
        }
      })
      .addCase(markAttendance.rejected, (state, action) => {
        state.updatingEmployeeId = null;
        state.error = action.payload as string;
        console.error('Mark attendance rejected:', action.payload);
        // Rollback: filter out any temp entry
        state.records = state.records.filter(r => !r.id.startsWith('temp_'));
      });
  },
});

export const { setSelectedDate } = attendanceSlice.actions;
export default attendanceSlice.reducer;
