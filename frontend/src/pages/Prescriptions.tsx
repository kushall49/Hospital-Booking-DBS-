import { useState, useEffect } from 'react';
import { prescriptionAPI } from '../services/api';
import { format } from 'date-fns';

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await prescriptionAPI.getAll();
      setPrescriptions(response.data.data);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Prescriptions</h1>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="space-y-6">
          {prescriptions.map((prescription: any) => (
            <div key={prescription.id} className="card">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Patient: {prescription.patient?.firstName} {prescription.patient?.lastName}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Dr. {prescription.doctor?.firstName} {prescription.doctor?.lastName} -{' '}
                    {prescription.doctor?.specialization}
                  </p>
                </div>
                <span className="text-sm text-gray-500">
                  {format(new Date(prescription.issuedAt), 'MMM dd, yyyy')}
                </span>
              </div>

              {prescription.notes && (
                <p className="text-sm text-gray-700 mb-4">
                  <span className="font-medium">Notes:</span> {prescription.notes}
                </p>
              )}

              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-900 mb-3">Medications:</h4>
                <div className="space-y-3">
                  {prescription.items?.map((item: any) => (
                    <div key={item.id} className="bg-gray-50 p-3 rounded-lg">
                      <p className="font-medium text-gray-900">{item.medicineName}</p>
                      <div className="grid grid-cols-3 gap-2 mt-2 text-sm text-gray-600">
                        <p><span className="font-medium">Dosage:</span> {item.dosage}</p>
                        <p><span className="font-medium">Frequency:</span> {item.frequency}</p>
                        <p><span className="font-medium">Duration:</span> {item.durationDays} days</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && prescriptions.length === 0 && (
        <div className="card text-center py-12 text-gray-500">
          No prescriptions found
        </div>
      )}
    </div>
  );
}
