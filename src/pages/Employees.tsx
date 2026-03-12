import { useState, useEffect } from 'react';
import { PlusCircle, Search, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { fetchEmployees, addEmployee, removeEmployee, selectDepartments } from '@/store/slices/employeesSlice';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { DEPARTMENTS } from '@/lib/departments';
import { type Employee } from '@/types';

export function Employees() {
  const dispatch = useAppDispatch();
  const employees = useAppSelector(s => s.employees.items);
  const status = useAppSelector(s => s.employees.status);
  const existingDepartments = useAppSelector(selectDepartments);

  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState({ employee_id: '', full_name: '', email: '', department: '' });

  // Combined list for "Add Employee" form: defaults + any existing ones found in data
  const formDepartments = Array.from(new Set([...DEPARTMENTS, ...existingDepartments])).sort();

  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to remove this employee?')) {
      await dispatch(removeEmployee(id));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const result = await dispatch(addEmployee(formData as Partial<Employee>));
    if (addEmployee.fulfilled.match(result)) {
      setIsAdding(false);
      setFormData({ employee_id: '', full_name: '', email: '', department: '' });
    } else {
      const err = (result as any).error?.message || 'Failed to create employee';
      setFormError(err);
    }
  };

  const filtered = employees.filter(
    e =>
      e.full_name.toLowerCase().includes(search.toLowerCase()) ||
      e.employee_id.toLowerCase().includes(search.toLowerCase())
  );

  const isLoading = status === 'loading';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Employees Directory</h2>
          <p className="text-muted-foreground opacity-80 mt-1">Manage personnel and departments.</p>
        </div>
        {!isAdding && (
          <Button onClick={() => setIsAdding(true)} className="flex items-center gap-2">
            <PlusCircle className="mr-2 h-4 w-4" /> Add Employee
          </Button>
        )}
      </div>

      {isAdding && (
        <Card className="border-primary/50 shadow-sm">
          <CardHeader>
            <CardTitle>Add New Employee</CardTitle>
            <CardDescription>Enter the basic personnel information.</CardDescription>
          </CardHeader>
          <CardContent>
            {formError && <div className="mb-4 text-sm text-destructive">{formError}</div>}
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Employee ID</label>
                  <Input
                    required
                    value={formData.employee_id}
                    onChange={e => setFormData({ ...formData, employee_id: e.target.value })}
                    placeholder="E.g., HR-101"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Full Name</label>
                  <Input
                    required
                    value={formData.full_name}
                    onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Address</label>
                  <Input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Department</label>
                  <Select
                    required
                    value={formData.department}
                    onChange={e => setFormData({ ...formData, department: e.target.value })}
                    placeholder="Select department..."
                  >
                    {formDepartments.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => { setIsAdding(false); setFormError(null); }}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Employee</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <div className="flex flex-col md:flex-row items-center p-4 gap-4 border-b bg-muted/20">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by name or ID..."
              className="pl-8"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="w-full md:w-48">
            <Select
              value={department}
              onChange={e => setDepartment(e.target.value)}
              placeholder="All departments"
            >
              {existingDepartments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </Select>
          </div>
        </div>
        <div className="divide-y max-h-[600px] overflow-auto">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading employees...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No employees found matching criteria.
            </div>
          ) : (
            filtered.map(emp => (
              <div
                key={emp.id}
                className="flex flex-row items-center justify-between p-4 hover:bg-muted/10 transition-colors group"
              >
                <div className="flex flex-col gap-1">
                  <div className="font-medium flex items-center gap-2">
                    {emp.full_name}
                    <span className="bg-primary/10 text-primary text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">
                      {emp.employee_id}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {emp.email} • {emp.department}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(emp.id)}
                  className="opacity-0 group-hover:opacity-100 text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
