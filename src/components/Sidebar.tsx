import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, CalendarCheck2, BarChart2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
  hideHeader?: boolean;
}

export function Sidebar({ className, onNavigate, hideHeader = false }: SidebarProps) {
  const links = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Employees', path: '/employees', icon: Users },
    { name: 'Attendance', path: '/attendance', icon: CalendarCheck2 },
    { name: 'Reports', path: '/reports', icon: BarChart2 },
  ];

  return (
    <div className={cn('flex h-full w-64 flex-col border-r bg-background', className)}>
      {!hideHeader && (
        <div className="flex h-14 items-center border-b px-6">
          <h2 className="text-lg font-semibold tracking-tight text-primary">HRMS Lite</h2>
        </div>
      )}
      <div className="flex-1 overflow-auto py-4">
        <nav className="grid gap-1 px-4">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {link.name}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
