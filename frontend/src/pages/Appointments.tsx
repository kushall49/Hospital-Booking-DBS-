import { useState, useEffect } from 'react';
import { appointmentAPI } from '../services/api';
import AppointmentCard from '../components/AppointmentCard';
import { useAuthStore } from '../context/authStore';
import { FaList, FaClock, FaCheckCircle, FaTimes, FaSpinner, FaCalendarTimes } from 'react-icons/fa';

export default function Appointments() {
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const filterConfig = {
    all: { label: 'All', icon: FaList },
    scheduled: { label: 'Scheduled', icon: FaClock },
    completed: { label: 'Completed', icon: FaCheckCircle },
    cancelled: { label: 'Cancelled', icon: FaTimes },
  };

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (filter !== 'all') {
        params.status = filter.toUpperCase();
      }
      const response = await appointmentAPI.getAll(params);
      setAppointments(response.data.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await appointmentAPI.cancel(id);
        alert('Appointment cancelled successfully');
        fetchAppointments();
      } catch (error) {
        console.error('Error cancelling appointment:', error);
        alert('Failed to cancel appointment');
      }
    }
  };

  const handleComplete = async (id: string) => {
    if (window.confirm('Mark this appointment as completed?')) {
      try {
        await appointmentAPI.update(id, { status: 'COMPLETED' });
        alert('Appointment marked as completed');
        fetchAppointments();
      } catch (error) {
        console.error('Error completing appointment:', error);
        alert('Failed to update appointment');
      }
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
        Appointments
      </h1>

      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex flex-wrap gap-3">
          {Object.entries(filterConfig).map(([status, config]) => {
            const Icon = config.icon;
            return (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg ${
                  filter === status
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon className="text-sm" />
                <span>{config.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 bg-white rounded-xl shadow-md">
          <FaSpinner className="animate-spin text-4xl text-blue-600 mr-3" />
          <span className="text-gray-600 font-medium">Loading appointments...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {appointments.map((appointment: any) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onCancel={handleCancel}
              onComplete={user?.role === 'DOCTOR' ? handleComplete : undefined}
            />
          ))}
        </div>
      )}

      {!loading && appointments.length === 0 && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <FaCalendarTimes className="text-6xl text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No appointments found</p>
          <p className="text-gray-400 text-sm mt-2">Try changing the filter or create a new appointment</p>
        </div>
      )}
    </div>
  );
}
