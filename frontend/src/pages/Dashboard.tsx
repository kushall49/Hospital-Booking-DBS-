import { useAuthStore } from '../context/authStore';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { appointmentAPI, doctorAPI, patientAPI } from '../services/api';
import { FaUserInjured, FaUserMd, FaCalendarCheck, FaCalendarDay, FaChartLine } from 'react-icons/fa';

export default function Dashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalAppointments: 0,
    todayAppointments: 0,
    totalDoctors: 0,
    totalPatients: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch appointments
      const appointmentsResponse = await appointmentAPI.getAll();
      const appointments = appointmentsResponse.data.data || [];
      
      // Count total appointments
      const totalAppointments = appointments.length;
      
      // Count today's appointments
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayAppointments = appointments.filter((apt: any) => {
        const aptDate = new Date(apt.scheduledStart);
        aptDate.setHours(0, 0, 0, 0);
        return aptDate.getTime() === today.getTime();
      }).length;

      // Fetch doctors count
      const doctorsResponse = await doctorAPI.getAll();
      const totalDoctors = doctorsResponse.data.pagination?.total || 0;

      // Fetch patients count (only for non-patient users)
      let totalPatients = 0;
      if (user?.role !== 'PATIENT') {
        const patientsResponse = await patientAPI.getAll();
        totalPatients = patientsResponse.data.pagination?.total || 0;
      }
      
      setStats({ totalAppointments, todayAppointments, totalDoctors, totalPatients });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleScheduleAppointment = () => {
    navigate('/doctors');
  };

  const handleCreatePrescription = () => {
    navigate('/prescriptions');
  };

  const handleViewReports = () => {
    navigate('/appointments');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
          Welcome back, {user?.profile?.firstName || user?.email}!
        </h1>
        <p className="text-gray-600 mt-1">Here's what's happening with your hospital today</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {user?.role !== 'PATIENT' && (
          <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-blue-600">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-100 p-3 rounded-lg">
                <FaUserInjured className="text-2xl text-blue-600" />
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-gray-900">{stats.totalPatients}</p>
              </div>
            </div>
            <h3 className="text-sm font-semibold text-gray-700">Total Patients</h3>
            <p className="text-xs text-gray-500 mt-1">Registered in system</p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-green-600">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <FaUserMd className="text-2xl text-green-600" />
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-gray-900">{stats.totalDoctors}</p>
            </div>
          </div>
          <h3 className="text-sm font-semibold text-gray-700">Available Doctors</h3>
          <p className="text-xs text-gray-500 mt-1">Specialist doctors</p>
        </div>

        <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-orange-600">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-orange-100 p-3 rounded-lg">
              <FaCalendarCheck className="text-2xl text-orange-600" />
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-gray-900">{stats.totalAppointments}</p>
            </div>
          </div>
          <h3 className="text-sm font-semibold text-gray-700">Total Appointments</h3>
          <p className="text-xs text-gray-500 mt-1">All scheduled</p>
        </div>

        <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-purple-600">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <FaCalendarDay className="text-2xl text-purple-600" />
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-gray-900">{stats.todayAppointments}</p>
            </div>
          </div>
          <h3 className="text-sm font-semibold text-gray-700">Today's Appointments</h3>
          <p className="text-xs text-gray-500 mt-1">Scheduled for today</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {user?.role !== 'PATIENT' && (
          <button 
            onClick={handleScheduleAppointment}
            className="flex items-center justify-center space-x-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-lg font-semibold shadow-md hover:shadow-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200"
          >
            <FaCalendarCheck className="text-xl" />
            <span>Schedule Appointment</span>
          </button>
        )}
        <button 
          onClick={handleViewReports}
          className="flex items-center justify-center space-x-3 bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-4 rounded-lg font-semibold shadow-md hover:shadow-lg hover:from-green-700 hover:to-green-800 transition-all duration-200"
        >
          <FaChartLine className="text-xl" />
          <span>View Reports</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-gray-600">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">System Information</h2>
        <div className="space-y-2 text-sm">
          <p className="text-gray-700"><span className="font-medium">Role:</span> {user?.role}</p>
          <p className="text-gray-700"><span className="font-medium">Email:</span> {user?.email}</p>
          <p className="text-gray-700"><span className="font-medium">Status:</span> <span className="text-green-600 font-semibold">Active</span></p>
        </div>
      </div>
    </div>
  );
}
