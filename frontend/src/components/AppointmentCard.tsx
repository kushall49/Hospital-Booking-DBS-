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
}

export default function AppointmentCard({ appointment, onCancel }: AppointmentCardProps) {
  const statusColors = {
    SCHEDULED: 'bg-blue-100 text-blue-800',
    COMPLETED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    NO_SHOW: 'bg-gray-100 text-gray-800',
  };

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
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {appointment.patient
              ? `${appointment.patient.firstName} ${appointment.patient.lastName}`
              : `Dr. ${appointment.doctor?.firstName} ${appointment.doctor?.lastName}`}
          </h3>
          {appointment.doctor && (
            <p className="text-sm text-gray-600">{appointment.doctor.specialization}</p>
          )}
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            statusColors[appointment.status as keyof typeof statusColors]
          }`}
        >
          {appointment.status}
        </span>
      </div>

      <div className="space-y-2 text-sm text-gray-600">
        <p>
          <span className="font-medium">Date:</span> {formatDate(appointment.scheduledStart)}
        </p>
        {appointment.reason && (
          <p>
            <span className="font-medium">Reason:</span> {appointment.reason}
          </p>
        )}
      </div>

      {appointment.status === 'SCHEDULED' && onCancel && (
        <div className="mt-4 pt-4 border-t">
          <button
            onClick={() => onCancel(appointment.id)}
            className="btn-danger w-full"
          >
            Cancel Appointment
          </button>
        </div>
      )}
    </div>
  );
}
