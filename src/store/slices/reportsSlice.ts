import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/services/api';
import { type AttendanceSummary, type AttendanceByRangeItem } from '@/types';

interface ReportsState {
  summary: AttendanceSummary[];
  rangeData: AttendanceByRangeItem[];
  summaryStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  rangeStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: ReportsState = {
  summary: [],
  rangeData: [],
  summaryStatus: 'idle',
  rangeStatus: 'idle',
  error: null,
};

export const fetchAttendanceSummary = createAsyncThunk(
  'reports/fetchSummary',
  async (department?: string) => {
    const res = await api.getAttendanceSummary(department);
    return res.data.data;
  }
);

export const fetchAttendanceByRange = createAsyncThunk(
  'reports/fetchByRange',
  async ({ start_date, end_date, department }: { start_date: string; end_date: string; department?: string }) => {
    const res = await api.getAttendanceByRange(start_date, end_date, undefined, department);
    return res.data.data;
  }
);

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendanceSummary.pending, (state) => {
        state.summaryStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchAttendanceSummary.fulfilled, (state, action) => {
        state.summaryStatus = 'succeeded';
        state.summary = action.payload;
      })
      .addCase(fetchAttendanceSummary.rejected, (state, action) => {
        state.summaryStatus = 'failed';
        state.error = action.error.message ?? 'Failed to fetch summary';
      })
      .addCase(fetchAttendanceByRange.pending, (state) => {
        state.rangeStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchAttendanceByRange.fulfilled, (state, action) => {
        state.rangeStatus = 'succeeded';
        state.rangeData = action.payload;
      })
      .addCase(fetchAttendanceByRange.rejected, (state, action) => {
        state.rangeStatus = 'failed';
        state.error = action.error.message ?? 'Failed to fetch range data';
      });
  },
});

export default reportsSlice.reducer;
