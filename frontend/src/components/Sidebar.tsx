import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../context/authStore';

export default function Sidebar() {
  const { user } = useAuthStore();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: '📊', roles: ['ADMIN', 'DOCTOR', 'PATIENT', 'RECEPTIONIST'] },
    { path: '/patients', label: 'Patients', icon: '🧑‍⚕️', roles: ['ADMIN', 'DOCTOR', 'RECEPTIONIST'] },
    { path: '/doctors', label: 'Doctors', icon: '👨‍⚕️', roles: ['ADMIN', 'PATIENT', 'RECEPTIONIST'] },
    { path: '/appointments', label: 'Appointments', icon: '📅', roles: ['ADMIN', 'DOCTOR', 'PATIENT', 'RECEPTIONIST'] },
    { path: '/prescriptions', label: 'Prescriptions', icon: '💊', roles: ['ADMIN', 'DOCTOR', 'PATIENT'] },
  ];

  const filteredNavItems = navItems.filter((item) =>
    item.roles.includes(user?.role || '')
  );

  return (
    <aside className="bg-white w-64 min-h-screen shadow-md fixed left-0 top-16 overflow-y-auto">
      <nav className="p-4 space-y-2">
        {filteredNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary-100 text-primary-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`
            }
          >
            <span className="text-2xl">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
