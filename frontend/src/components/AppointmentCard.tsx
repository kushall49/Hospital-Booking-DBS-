import { FaUserInjured, FaUserMd, FaCalendar, FaFileAlt, FaClock, FaCheckCircle, FaTimes, FaTimesCircle } from 'react-icons/fa';

interface AppointmentCardProps {
  appointment: {
    id: string;
    scheduledStart: string;
    scheduledEnd: string;
    status: string;
    reason?: string;
    patient?: {
      firstName: string;
      lastName: string;
    };
    doctor?: {
      firstName: string;
      lastName: string;
      specialization: string;
    };
  };
  onCancel?: (id: string) => void;
  onComplete?: (id: string) => void;
}

export default function AppointmentCard({ appointment, onCancel, onComplete }: AppointmentCardProps) {
  const statusConfig = {
    SCHEDULED: { bg: 'bg-blue-100', text: 'text-blue-800', icon: FaClock },
    COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: FaCheckCircle },
    CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', icon: FaTimes },
    NO_SHOW: { bg: 'bg-gray-100', text: 'text-gray-800', icon: FaTimesCircle },
  };

  const status = statusConfig[appointment.status as keyof typeof statusConfig];
  const StatusIcon = status?.icon || FaClock;

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-blue-600">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-100 p-2 rounded-lg">
            {appointment.patient ? (
              <FaUserInjured className="text-xl text-blue-600" />
            ) : (
              <FaUserMd className="text-xl text-blue-600" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {appointment.patient
                ? `${appointment.patient.firstName} ${appointment.patient.lastName}`
                : `Dr. ${appointment.doctor?.firstName} ${appointment.doctor?.lastName}`}
            </h3>
            {appointment.doctor && (
              <p className="text-sm text-gray-600 flex items-center space-x-1">
                <FaUserMd className="text-xs" />
                <span>{appointment.doctor.specialization}</span>
              </p>
            )}
          </div>
        </div>
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${status?.bg} ${status?.text}`}>
          <StatusIcon className="text-sm" />
          <span className="text-xs font-medium">{appointment.status}</span>
        </div>
      </div>

      <div className="space-y-2 text-sm text-gray-700">
        <p className="flex items-center space-x-2">
          <FaCalendar className="text-gray-400" />
          <span className="font-medium">Date:</span>
          <span>{formatDate(appointment.scheduledStart)}</span>
        </p>
        {appointment.reason && (
          <p className="flex items-center space-x-2">
            <FaFileAlt className="text-gray-400" />
            <span className="font-medium">Reason:</span>
            <span>{appointment.reason}</span>
          </p>
        )}
      </div>

      {appointment.status === 'SCHEDULED' && (
        <div className="mt-4 pt-4 border-t flex gap-2">
          {onComplete && (
            <button
              onClick={() => onComplete(appointment.id)}
              className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg hover:from-green-700 hover:to-green-800 transition-all duration-200"
            >
              <FaCheckCircle className="text-lg" />
              <span>Mark as Completed</span>
            </button>
          )}
          {onCancel && (
            <button
              onClick={() => onCancel(appointment.id)}
              className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg hover:from-red-700 hover:to-red-800 transition-all duration-200"
            >
              <FaTimes className="text-lg" />
              <span>Cancel</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
