import { useEffect, useState } from 'react';
import { supabase, CartEntry, Party, Payment } from '../lib/supabase';
import { TrendingUp, Users, Package, IndianRupee, Truck } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalParties: 0,
    totalEntries: 0,
    totalAmount: 0,
    totalPaid: 0,
    totalPending: 0,
    totalTons: 0,
    totalKilometers: 0
  });

  const [recentEntries, setRecentEntries] = useState<(CartEntry & { party_name: string })[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const { data: parties } = await supabase.from('parties').select('*');
    const { data: entries } = await supabase.from('cart_entries').select('*');
    const { data: payments } = await supabase.from('payments').select('*');

    const totalAmount = entries?.reduce((sum, entry) => sum + Number(entry.total_amount), 0) || 0;
    const totalPaid = payments?.reduce((sum, payment) => sum + Number(payment.amount), 0) || 0;
    const totalTons = entries?.reduce((sum, entry) => sum + Number(entry.net_ton), 0) || 0;
    const totalKilometers = entries?.reduce((sum, entry) => sum + Number(entry.total_kilometer), 0) || 0;

    setStats({
      totalParties: parties?.length || 0,
      totalEntries: entries?.length || 0,
      totalAmount,
      totalPaid,
      totalPending: totalAmount - totalPaid,
      totalTons,
      totalKilometers
    });

    const { data: recentData } = await supabase
      .from('cart_entries')
      .select('*, parties(name)')
      .order('created_at', { ascending: false })
      .limit(5);

    if (recentData) {
      setRecentEntries(recentData.map(entry => ({
        ...entry,
        party_name: (entry.parties as any)?.name || ''
      })));
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">ડેશબોર્ડ</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">કુલ પાર્ટીઓ</p>
              <p className="text-3xl font-bold mt-2">{stats.totalParties}</p>
            </div>
            <Users className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">કુલ એન્ટ્રીઓ</p>
              <p className="text-3xl font-bold mt-2">{stats.totalEntries}</p>
            </div>
            <Package className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">કુલ ટન</p>
              <p className="text-3xl font-bold mt-2">{stats.totalTons.toFixed(2)}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">કુલ કિલોમીટર</p>
              <p className="text-3xl font-bold mt-2">{stats.totalKilometers.toFixed(0)}</p>
            </div>
            <Truck className="w-12 h-12 text-orange-200" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <IndianRupee className="w-6 h-6 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-800">કુલ રકમ</h3>
          </div>
          <p className="text-3xl font-bold text-green-600">₹{stats.totalAmount.toFixed(2)}</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <IndianRupee className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-800">ચૂકવેલ રકમ</h3>
          </div>
          <p className="text-3xl font-bold text-blue-600">₹{stats.totalPaid.toFixed(2)}</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <IndianRupee className="w-6 h-6 text-red-600" />
            <h3 className="text-lg font-semibold text-gray-800">બાકી રકમ</h3>
          </div>
          <p className="text-3xl font-bold text-red-600">₹{stats.totalPending.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">તાજેતરની એન્ટ્રીઓ</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">પાર્ટી નામ</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">સામગ્રી</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">ટન</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">રકમ</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">તારીખ</th>
              </tr>
            </thead>
            <tbody>
              {recentEntries.map((entry) => (
                <tr key={entry.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm">{entry.party_name}</td>
                  <td className="py-3 px-4 text-sm">{entry.load_material}</td>
                  <td className="py-3 px-4 text-sm text-right">{Number(entry.net_ton).toFixed(2)}</td>
                  <td className="py-3 px-4 text-sm text-right font-semibold">₹{Number(entry.total_amount).toFixed(2)}</td>
                  <td className="py-3 px-4 text-sm">{new Date(entry.entry_date).toLocaleDateString('en-GB')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
