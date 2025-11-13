import { useState } from 'react';
import { MapPin, Package, User, DollarSign } from 'lucide-react';
import { supabase, RideType } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export const RideBooking = () => {
  const { user } = useAuth();
  const [rideType, setRideType] = useState<RideType>('transport');
  const [pickupAddress, setPickupAddress] = useState('');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [price, setPrice] = useState(1000);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const calculatePrice = (pickup: string, dropoff: string) => {
    const distance = Math.abs(pickup.length - dropoff.length);
    return Math.max(1000, distance * 100);
  };

  const handleAddressChange = (pickup: string, dropoff: string) => {
    if (pickup && dropoff) {
      setPrice(calculatePrice(pickup, dropoff));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setSuccess(false);

    try {
      const { error } = await supabase.from('rides').insert([
        {
          client_id: user.id,
          pickup_lat: 14.6928 + Math.random() * 0.1,
          pickup_lng: -17.4467 + Math.random() * 0.1,
          pickup_address: pickupAddress,
          dropoff_lat: 14.6928 + Math.random() * 0.1,
          dropoff_lng: -17.4467 + Math.random() * 0.1,
          dropoff_address: dropoffAddress,
          price,
          ride_type: rideType,
          notes,
          status: 'pending',
        },
      ]);

      if (error) throw error;

      setSuccess(true);
      setPickupAddress('');
      setDropoffAddress('');
      setNotes('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error creating ride:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Commander une course</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type de service
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRideType('transport')}
              className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 transition ${
                rideType === 'transport'
                  ? 'border-green-600 bg-green-50 text-green-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="font-medium">Transport</span>
            </button>
            <button
              type="button"
              onClick={() => setRideType('delivery')}
              className={`flex items-center justify-center gap-2 p-4 rounded-lg border-2 transition ${
                rideType === 'delivery'
                  ? 'border-green-600 bg-green-50 text-green-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Package className="w-5 h-5" />
              <span className="font-medium">Livraison</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Adresse de départ
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={pickupAddress}
              onChange={(e) => {
                setPickupAddress(e.target.value);
                handleAddressChange(e.target.value, dropoffAddress);
              }}
              placeholder="Ex: Plateau, Dakar"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Adresse de destination
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 w-5 h-5 text-green-600" />
            <input
              type="text"
              value={dropoffAddress}
              onChange={(e) => {
                setDropoffAddress(e.target.value);
                handleAddressChange(pickupAddress, e.target.value);
              }}
              placeholder="Ex: Almadies, Dakar"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Instructions supplémentaires (optionnel)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Des détails particuliers..."
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
          />
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-600 font-medium">Prix estimé</span>
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              <span className="text-2xl font-bold text-green-600">{price} FCFA</span>
            </div>
          </div>
        </div>

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            Course créée avec succès! Un chauffeur va bientôt vous contacter.
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Recherche de chauffeur...' : 'Commander maintenant'}
        </button>
      </form>
    </div>
  );
};
