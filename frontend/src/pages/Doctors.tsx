import { useState, useEffect } from 'react';
import { doctorAPI, patientAPI, appointmentAPI } from '../services/api';
import { useAuthStore } from '../context/authStore';

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [appointmentData, setAppointmentData] = useState({
    patientId: '',
    scheduledStart: '',
    scheduledEnd: '',
    reason: '',
  });
  const { user } = useAuthStore();

  useEffect(() => {
    fetchDoctors();
    if (user?.role === 'ADMIN' || user?.role === 'RECEPTIONIST') {
      fetchPatients();
    }
  }, [searchTerm]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await doctorAPI.getAll({
        search: searchTerm || undefined,
      });
      setDoctors(response.data.data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await patientAPI.getAll();
      setPatients(response.data.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const handleBookAppointment = (doctor: any) => {
    setSelectedDoctor(doctor);
    setShowModal(true);
    const patientId = user?.role === 'PATIENT' ? user.id : '';
    setAppointmentData({
      patientId,
      scheduledStart: '',
      scheduledEnd: '',
      reason: '',
    });
  };

  const handleSubmitAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Calculate scheduledEnd as 1 hour after scheduledStart if not provided
      const startTime = new Date(appointmentData.scheduledStart);
      const endTime = appointmentData.scheduledEnd 
        ? new Date(appointmentData.scheduledEnd)
        : new Date(startTime.getTime() + 60 * 60 * 1000); // Add 1 hour

      await appointmentAPI.create({
        patientId: appointmentData.patientId,
        doctorId: selectedDoctor.id,
        scheduledStart: startTime.toISOString(),
        scheduledEnd: endTime.toISOString(),
        reason: appointmentData.reason,
      });
      alert('Appointment booked successfully!');
      setShowModal(false);
      setSelectedDoctor(null);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to book appointment');
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Doctors</h1>

      <div className="card mb-6">
        <input
          type="text"
          placeholder="Search doctors by name or specialization..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field"
        />
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor: any) => (
            <div key={doctor.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Dr. {doctor.firstName} {doctor.lastName}
                  </h3>
                  <p className="text-sm text-primary-600 font-medium">
                    {doctor.specialization}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <p><span className="font-medium">License:</span> {doctor.licenseNumber}</p>
                <p><span className="font-medium">Phone:</span> {doctor.phone}</p>
                {doctor.bio && (
                  <p className="mt-3 text-gray-700">{doctor.bio}</p>
                )}
              </div>

              <div className="mt-4 pt-4 border-t">
                <button 
                  onClick={() => handleBookAppointment(doctor)}
                  className="btn-primary w-full"
                >
                  Book Appointment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && doctors.length === 0 && (
        <div className="card text-center py-12 text-gray-500">
          No doctors found
        </div>
      )}

      {/* Appointment Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              Book Appointment with Dr. {selectedDoctor?.firstName} {selectedDoctor?.lastName}
            </h2>
            <form onSubmit={handleSubmitAppointment} className="space-y-4">
              {(user?.role === 'ADMIN' || user?.role === 'RECEPTIONIST') && (
                <div>
                  <label className="block text-sm font-medium mb-1">Patient *</label>
                  <select
                    required
                    value={appointmentData.patientId}
                    onChange={(e) =>
                      setAppointmentData({ ...appointmentData, patientId: e.target.value })
                    }
                    className="input-field"
                  >
                    <option value="">Select Patient</option>
                    {patients.map((patient: any) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.firstName} {patient.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-1">Date & Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={appointmentData.scheduledStart}
                  onChange={(e) =>
                    setAppointmentData({ ...appointmentData, scheduledStart: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Reason *</label>
                <textarea
                  required
                  rows={3}
                  value={appointmentData.reason}
                  onChange={(e) =>
                    setAppointmentData({ ...appointmentData, reason: e.target.value })
                  }
                  className="input-field"
                  placeholder="Reason for appointment..."
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Book Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
