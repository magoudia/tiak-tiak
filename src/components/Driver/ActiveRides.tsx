import { useEffect, useState } from 'react';
import { MapPin, Navigation, CheckCircle } from 'lucide-react';
import { supabase, Ride } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export const ActiveRides = () => {
  const { user } = useAuth();
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchActiveRides();
    }
  }, [user]);

  const fetchActiveRides = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('rides')
      .select('*')
      .eq('driver_id', user.id)
      .in('status', ['accepted', 'in_progress'])
      .order('created_at', { ascending: false });

    if (data && !error) {
      setRides(data);
    }
    setLoading(false);
  };

  const startRide = async (rideId: string) => {
    const { error } = await supabase
      .from('rides')
      .update({ status: 'in_progress' })
      .eq('id', rideId);

    if (!error) {
      fetchActiveRides();
    }
  };

  const completeRide = async (rideId: string) => {
    const { error } = await supabase
      .from('rides')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      })
      .eq('id', rideId);

    if (!error) {
      fetchActiveRides();
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Mes courses actives</h2>

      {rides.length === 0 ? (
        <div className="text-center py-12">
          <Navigation className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">Aucune course active</p>
          <p className="text-sm text-gray-500 mt-2">Acceptez une course pour commencer</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rides.map((ride) => (
            <div key={ride.id} className="border-2 border-blue-200 rounded-lg p-5 bg-blue-50">
              <div className="flex justify-between items-start mb-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    ride.status === 'in_progress'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {ride.status === 'in_progress' ? 'En cours' : 'Acceptée'}
                </span>
                <span className="text-xl font-bold text-green-600">{ride.price} FCFA</span>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Départ</p>
                    <p className="font-medium text-gray-900">{ride.pickup_address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Arrivée</p>
                    <p className="font-medium text-gray-900">{ride.dropoff_address}</p>
                  </div>
                </div>
              </div>

              {ride.notes && (
                <div className="mb-4 p-3 bg-white rounded-lg">
                  <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Instructions</p>
                  <p className="text-sm text-gray-700">{ride.notes}</p>
                </div>
              )}

              <div className="flex gap-3">
                {ride.status === 'accepted' && (
                  <button
                    onClick={() => startRide(ride.id)}
                    className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2"
                  >
                    <Navigation className="w-4 h-4" />
                    Démarrer la course
                  </button>
                )}
                {ride.status === 'in_progress' && (
                  <button
                    onClick={() => completeRide(ride.id)}
                    className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Terminer la course
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
