import { useAuthStore } from '../context/authStore';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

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
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Welcome back, {user?.profile?.firstName || user?.email}!
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <h3 className="text-lg font-semibold mb-2">Patients</h3>
          <p className="text-3xl font-bold">5</p>
          <p className="text-sm opacity-90 mt-1">Total registered</p>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <h3 className="text-lg font-semibold mb-2">Doctors</h3>
          <p className="text-3xl font-bold">3</p>
          <p className="text-sm opacity-90 mt-1">Available specialists</p>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <h3 className="text-lg font-semibold mb-2">Appointments</h3>
          <p className="text-3xl font-bold">0</p>
          <p className="text-sm opacity-90 mt-1">Scheduled today</p>
        </div>

        <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <h3 className="text-lg font-semibold mb-2">Prescriptions</h3>
          <p className="text-3xl font-bold">0</p>
          <p className="text-sm opacity-90 mt-1">Issued this week</p>
        </div>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {user?.role !== 'PATIENT' && (
            <button 
              onClick={handleScheduleAppointment}
              className="btn-primary py-3"
            >
              📅 Schedule Appointment
            </button>
          )}
          {user?.role === 'DOCTOR' && (
            <button 
              onClick={handleCreatePrescription}
              className="btn-primary py-3"
            >
              💊 Create Prescription
            </button>
          )}
          <button 
            onClick={handleViewReports}
            className="btn-primary py-3"
          >
            📊 View Reports
          </button>
        </div>
      </div>

      <div className="card mt-6">
        <h2 className="text-xl font-semibold mb-4">System Information</h2>
        <div className="space-y-2 text-sm">
          <p><span className="font-medium">Role:</span> {user?.role}</p>
          <p><span className="font-medium">Email:</span> {user?.email}</p>
          <p><span className="font-medium">Status:</span> <span className="text-green-600">Active</span></p>
        </div>
      </div>
    </div>
  );
}
