import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../context/authStore';
import { MdDashboard, MdEventNote } from 'react-icons/md';
import { FaUserInjured, FaUserMd } from 'react-icons/fa';

export default function Sidebar() {
  const { user } = useAuthStore();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: MdDashboard, roles: ['ADMIN', 'DOCTOR', 'PATIENT', 'RECEPTIONIST'] },
    { path: '/patients', label: 'Patients', icon: FaUserInjured, roles: ['ADMIN', 'DOCTOR', 'RECEPTIONIST'] },
    { path: '/doctors', label: 'Doctors', icon: FaUserMd, roles: ['ADMIN', 'PATIENT', 'RECEPTIONIST'] },
    { path: '/appointments', label: 'Appointments', icon: MdEventNote, roles: ['ADMIN', 'DOCTOR', 'PATIENT', 'RECEPTIONIST'] },
  ];

  const filteredNavItems = navItems.filter((item) =>
    item.roles.includes(user?.role || '')
  );

  return (
    <aside className="bg-white w-64 min-h-screen shadow-lg fixed left-0 top-16 overflow-y-auto border-r border-gray-200">
      <nav className="p-4 space-y-1">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                }`
              }
            >
              <Icon className="text-xl" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
