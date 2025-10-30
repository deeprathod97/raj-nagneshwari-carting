import { useState, useEffect } from 'react';
import { supabase, Party } from '../lib/supabase';
import { Plus, Edit, Trash2, X, Download } from 'lucide-react';

export default function PartyManagement() {
  const [parties, setParties] = useState<Party[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingParty, setEditingParty] = useState<Party | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    address: ''
  });

  const exportToExcel = () => {
    const headers = ['પાર્ટી નામ', 'મોબાઇલ નંબર', 'સરનામું', 'બનાવ્યાની તારીખ'];
    const csvData = parties.map(party => [
      party.name,
      party.mobile,
      party.address || '',
      new Date(party.created_at).toLocaleDateString('en-GB')
    ]);

    const csv = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `પાર્ટી_યાદી_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    loadParties();
  }, []);

  const loadParties = async () => {
    const { data } = await supabase
      .from('parties')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) setParties(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingParty) {
      await supabase
        .from('parties')
        .update(formData)
        .eq('id', editingParty.id);
    } else {
      await supabase
        .from('parties')
        .insert([formData]);
    }

    setFormData({ name: '', mobile: '', address: '' });
    setShowForm(false);
    setEditingParty(null);
    loadParties();
  };

  const handleEdit = (party: Party) => {
    setEditingParty(party);
    setFormData({
      name: party.name,
      mobile: party.mobile,
      address: party.address
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('શું તમે ખરેખર આ પાર્ટીને ડિલીટ કરવા માંગો છો?')) {
      await supabase.from('parties').delete().eq('id', id);
      loadParties();
    }
  };

  const resetForm = () => {
    setFormData({ name: '', mobile: '', address: '' });
    setShowForm(false);
    setEditingParty(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <h2 className="text-2xl font-bold text-gray-800">પાર્ટી મેનેજમેન્ટ</h2>
        <div className="flex gap-3">
          <button
            onClick={exportToExcel}
            className="bg-green-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition-colors shadow-lg"
          >
            <Download className="w-5 h-5" />
            Excel ડાઉનલોડ
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="bg-orange-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-700 transition-colors shadow-lg"
          >
            <Plus className="w-5 h-5" />
            નવી પાર્ટી ઉમેરો
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-orange-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-800">
              {editingParty ? 'પાર્ટી એડિટ કરો' : 'નવી પાર્ટી ઉમેરો'}
            </h3>
            <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">પાર્ટી નામ *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">મોબાઇલ નંબર *</label>
              <input
                type="tel"
                required
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">સરનામું</label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors font-medium"
              >
                {editingParty ? 'અપડેટ કરો' : 'સેવ કરો'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition-colors font-medium"
              >
                કેન્સલ
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-orange-600 text-white">
              <tr>
                <th className="text-left py-4 px-6 font-semibold">પાર્ટી નામ</th>
                <th className="text-left py-4 px-6 font-semibold">મોબાઇલ નંબર</th>
                <th className="text-left py-4 px-6 font-semibold">સરનામું</th>
                <th className="text-center py-4 px-6 font-semibold">ક્રિયા</th>
              </tr>
            </thead>
            <tbody>
              {parties.map((party) => (
                <tr key={party.id} className="border-b border-gray-100 hover:bg-orange-50 transition-colors">
                  <td className="py-4 px-6 font-medium text-gray-800">{party.name}</td>
                  <td className="py-4 px-6 text-gray-600">{party.mobile}</td>
                  <td className="py-4 px-6 text-gray-600">{party.address}</td>
                  <td className="py-4 px-6">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(party)}
                        className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(party.id)}
                        className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
