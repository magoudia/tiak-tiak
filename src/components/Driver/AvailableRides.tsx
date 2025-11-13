import { useEffect, useState } from 'react';
import { MapPin, Clock, DollarSign, Package, User } from 'lucide-react';
import { supabase, Ride } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export const AvailableRides = () => {
  const { user } = useAuth();
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAvailableRides();
    const subscription = supabase
      .channel('rides')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rides' }, () => {
        fetchAvailableRides();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchAvailableRides = async () => {
    const { data, error } = await supabase
      .from('rides')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (data && !error) {
      setRides(data);
    }
    setLoading(false);
  };

  const acceptRide = async (rideId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('rides')
      .update({
        driver_id: user.id,
        status: 'accepted',
        accepted_at: new Date().toISOString(),
      })
      .eq('id', rideId);

    if (!error) {
      fetchAvailableRides();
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
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Courses disponibles</h2>

      {rides.length === 0 ? (
        <div className="text-center py-12">
          <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">Aucune course disponible pour le moment</p>
          <p className="text-sm text-gray-500 mt-2">Les nouvelles courses apparaîtront ici</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rides.map((ride) => (
            <div
              key={ride.id}
              className="border-2 border-green-200 rounded-lg p-5 hover:shadow-lg transition bg-green-50"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  {ride.ride_type === 'transport' ? (
                    <User className="w-5 h-5 text-green-600" />
                  ) : (
                    <Package className="w-5 h-5 text-green-600" />
                  )}
                  <span className="font-medium text-gray-900">
                    {ride.ride_type === 'transport' ? 'Transport' : 'Livraison'}
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-full">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <span className="text-xl font-bold text-green-600">{ride.price} FCFA</span>
                </div>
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

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {new Date(ride.created_at).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                <button
                  onClick={() => acceptRide(ride.id)}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 transition"
                >
                  Accepter
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
