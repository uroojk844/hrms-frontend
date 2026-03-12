import { configureStore } from '@reduxjs/toolkit';
import employeesReducer from './slices/employeesSlice';
import attendanceReducer from './slices/attendanceSlice';
import reportsReducer from './slices/reportsSlice';

export const store = configureStore({
  reducer: {
    employees: employeesReducer,
    attendance: attendanceReducer,
    reports: reportsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
