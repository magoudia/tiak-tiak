import { useState, useEffect } from 'react';
import { LogOut, List, Navigation, BarChart3, ToggleLeft, ToggleRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { AvailableRides } from './AvailableRides';
import { ActiveRides } from './ActiveRides';
import { DriverStats } from './DriverStats';
import { supabase } from '../../lib/supabase';

type TabType = 'available' | 'active' | 'stats';

export const DriverDashboard = () => {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('available');
  const [isAvailable, setIsAvailable] = useState(false);

  useEffect(() => {
    if (user) {
      fetchAvailabilityStatus();
    }
  }, [user]);

  const fetchAvailabilityStatus = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('driver_profiles')
      .select('is_available')
      .eq('user_id', user.id)
      .maybeSingle();

    if (data) {
      setIsAvailable(data.is_available);
    }
  };

  const toggleAvailability = async () => {
    if (!user) return;

    const newStatus = !isAvailable;
    const { error } = await supabase
      .from('driver_profiles')
      .update({ is_available: newStatus })
      .eq('user_id', user.id);

    if (!error) {
      setIsAvailable(newStatus);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Tiak Tiak Driver</h1>
              <p className="text-sm text-gray-600">Bienvenue, {user?.name}</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={toggleAvailability}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                  isAvailable
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {isAvailable ? (
                  <>
                    <ToggleRight className="w-5 h-5" />
                    <span>Disponible</span>
                  </>
                ) : (
                  <>
                    <ToggleLeft className="w-5 h-5" />
                    <span>Indisponible</span>
                  </>
                )}
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <DriverStats />

        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('available')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
              activeTab === 'available'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <List className="w-5 h-5" />
            <span>Courses disponibles</span>
          </button>
          <button
            onClick={() => setActiveTab('active')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
              activeTab === 'active'
                ? 'bg-green-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Navigation className="w-5 h-5" />
            <span>Mes courses</span>
          </button>
        </div>

        <div className="max-w-4xl">
          {activeTab === 'available' && <AvailableRides />}
          {activeTab === 'active' && <ActiveRides />}
        </div>
      </main>
    </div>
  );
};
