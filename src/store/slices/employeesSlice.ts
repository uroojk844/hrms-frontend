import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { api } from '@/services/api';
import { type Employee } from '@/types';

interface EmployeesState {
  items: Employee[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: EmployeesState = {
  items: [],
  status: 'idle',
  error: null,
};

export const fetchEmployees = createAsyncThunk('employees/fetchAll', async (department?: string) => {
  const res = await api.getEmployees(department);
  return res.data.data;
});

export const addEmployee = createAsyncThunk('employees/add', async (data: Partial<Employee>) => {
  const res = await api.createEmployee(data);
  return res.data.data;
});

export const removeEmployee = createAsyncThunk('employees/remove', async (id: string) => {
  await api.deleteEmployee(id);
  return id;
});

const employeesSlice = createSlice({
  name: 'employees',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchEmployees.fulfilled, (state, action: PayloadAction<Employee[]>) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Failed to fetch employees';
      })
      .addCase(addEmployee.fulfilled, (state, action: PayloadAction<Employee>) => {
        state.items.push(action.payload);
      })
      .addCase(removeEmployee.fulfilled, (state, action: PayloadAction<string>) => {
        state.items = state.items.filter(e => e.id !== action.payload);
      });
  },
});

export const selectDepartments = (state: { employees: EmployeesState }) => {
  const departments = state.employees.items.map(e => e.department);
  return Array.from(new Set(departments)).filter(Boolean).sort();
};

export default employeesSlice.reducer;
