import { useState, useEffect } from 'react';
import { LogOut, Users, Bike, TrendingUp, DollarSign, Activity } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface Stats {
  totalUsers: number;
  totalDrivers: number;
  totalClients: number;
  totalRides: number;
  completedRides: number;
  pendingRides: number;
  totalRevenue: number;
}

export const AdminDashboard = () => {
  const { user, signOut } = useAuth();
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalDrivers: 0,
    totalClients: 0,
    totalRides: 0,
    completedRides: 0,
    pendingRides: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const [usersResult, ridesResult] = await Promise.all([
      supabase.from('users').select('role'),
      supabase.from('rides').select('price, status'),
    ]);

    const users = usersResult.data || [];
    const rides = ridesResult.data || [];

    const totalDrivers = users.filter((u) => u.role === 'driver').length;
    const totalClients = users.filter((u) => u.role === 'client').length;
    const completedRides = rides.filter((r) => r.status === 'completed').length;
    const pendingRides = rides.filter((r) => r.status === 'pending').length;
    const totalRevenue = rides
      .filter((r) => r.status === 'completed')
      .reduce((sum, r) => sum + r.price, 0);

    setStats({
      totalUsers: users.length,
      totalDrivers,
      totalClients,
      totalRides: rides.length,
      completedRides,
      pendingRides,
      totalRevenue,
    });
    setLoading(false);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-600">Bienvenue, {user?.name}</p>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{stats.totalUsers}</span>
            </div>
            <h3 className="text-gray-600 font-medium">Utilisateurs totaux</h3>
            <div className="mt-2 flex gap-4 text-sm">
              <span className="text-gray-500">{stats.totalClients} clients</span>
              <span className="text-gray-500">{stats.totalDrivers} conducteurs</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-100 p-3 rounded-full">
                <Bike className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{stats.totalRides}</span>
            </div>
            <h3 className="text-gray-600 font-medium">Courses totales</h3>
            <div className="mt-2 flex gap-4 text-sm">
              <span className="text-green-600">{stats.completedRides} terminées</span>
              <span className="text-yellow-600">{stats.pendingRides} en attente</span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-yellow-100 p-3 rounded-full">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
              <span className="text-3xl font-bold text-gray-900">
                {(stats.totalRevenue / 1000).toFixed(0)}K
              </span>
            </div>
            <h3 className="text-gray-600 font-medium">Revenu total</h3>
            <p className="mt-2 text-sm text-gray-500">{stats.totalRevenue} FCFA</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-600" />
              Activité récente
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <p className="font-medium text-gray-900">Courses terminées</p>
                  <p className="text-sm text-gray-500">Dernières 24h</p>
                </div>
                <span className="text-2xl font-bold text-green-600">
                  {stats.completedRides}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <p className="font-medium text-gray-900">Courses en attente</p>
                  <p className="text-sm text-gray-500">Actuellement</p>
                </div>
                <span className="text-2xl font-bold text-yellow-600">
                  {stats.pendingRides}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-gray-900">Taux de complétion</p>
                  <p className="text-sm text-gray-500">Global</p>
                </div>
                <span className="text-2xl font-bold text-blue-600">
                  {stats.totalRides > 0
                    ? ((stats.completedRides / stats.totalRides) * 100).toFixed(0)
                    : 0}
                  %
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Statistiques
            </h2>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Revenu moyen par course</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.completedRides > 0
                    ? (stats.totalRevenue / stats.completedRides).toFixed(0)
                    : 0}{' '}
                  FCFA
                </p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Courses par conducteur</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.totalDrivers > 0
                    ? (stats.totalRides / stats.totalDrivers).toFixed(1)
                    : 0}
                </p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Conducteurs actifs</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.totalDrivers}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
