import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, Star, Award } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export const DriverStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalRides: 0,
    todayRides: 0,
    totalEarnings: 0,
    todayEarnings: 0,
    rating: 0,
  });

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    if (!user) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data: allRides } = await supabase
      .from('rides')
      .select('price, created_at')
      .eq('driver_id', user.id)
      .eq('status', 'completed');

    const { data: todayRides } = await supabase
      .from('rides')
      .select('price')
      .eq('driver_id', user.id)
      .eq('status', 'completed')
      .gte('created_at', today.toISOString());

    const { data: driverProfile } = await supabase
      .from('driver_profiles')
      .select('rating, total_rides')
      .eq('user_id', user.id)
      .maybeSingle();

    const totalEarnings = allRides?.reduce((sum, ride) => sum + ride.price, 0) || 0;
    const todayEarnings = todayRides?.reduce((sum, ride) => sum + ride.price, 0) || 0;

    setStats({
      totalRides: driverProfile?.total_rides || 0,
      todayRides: todayRides?.length || 0,
      totalEarnings,
      todayEarnings,
      rating: driverProfile?.rating || 0,
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Revenus du jour</p>
            <p className="text-2xl font-bold text-green-600">{stats.todayEarnings} FCFA</p>
          </div>
          <div className="bg-green-100 p-3 rounded-full">
            <DollarSign className="w-6 h-6 text-green-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Courses du jour</p>
            <p className="text-2xl font-bold text-blue-600">{stats.todayRides}</p>
          </div>
          <div className="bg-blue-100 p-3 rounded-full">
            <TrendingUp className="w-6 h-6 text-blue-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Total courses</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalRides}</p>
          </div>
          <div className="bg-gray-100 p-3 rounded-full">
            <Award className="w-6 h-6 text-gray-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">Note moyenne</p>
            <p className="text-2xl font-bold text-yellow-600">
              {stats.rating.toFixed(1)} / 5
            </p>
          </div>
          <div className="bg-yellow-100 p-3 rounded-full">
            <Star className="w-6 h-6 text-yellow-600" />
          </div>
        </div>
      </div>
    </div>
  );
};
