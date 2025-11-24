interface PatientCardProps {
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    dob: string;
    gender: string;
    bloodGroup: string;
    phone: string;
    user?: {
      email: string;
      active: boolean;
    };
  };
  onClick?: (id: string) => void;
}

export default function PatientCard({ patient, onClick }: PatientCardProps) {
  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div
      className="card hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => onClick?.(patient.id)}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {patient.firstName} {patient.lastName}
          </h3>
          <p className="text-sm text-gray-600">{patient.user?.email}</p>
        </div>
        {patient.user && (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              patient.user.active
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {patient.user.active ? 'Active' : 'Inactive'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-gray-500">Age</p>
          <p className="font-medium">{calculateAge(patient.dob)} years</p>
        </div>
        <div>
          <p className="text-gray-500">Gender</p>
          <p className="font-medium capitalize">{patient.gender.toLowerCase()}</p>
        </div>
        <div>
          <p className="text-gray-500">Blood Group</p>
          <p className="font-medium">{patient.bloodGroup.replace('_', ' ')}</p>
        </div>
        <div>
          <p className="text-gray-500">Phone</p>
          <p className="font-medium">{patient.phone}</p>
        </div>
      </div>
    </div>
  );
}
