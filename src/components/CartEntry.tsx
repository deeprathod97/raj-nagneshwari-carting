import { useState, useEffect } from 'react';
import { supabase, Party, CartEntry as CartEntryType } from '../lib/supabase';
import { Plus, Edit, Trash2, X, Calculator } from 'lucide-react';

const MATERIAL_OPTIONS = [
  'કપશી ',
  'માટી',
  'રેતી',
  'અન્ય'
];

export default function CartEntry() {
  const [parties, setParties] = useState<Party[]>([]);
  const [entries, setEntries] = useState<(CartEntryType & { party_name: string })[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<CartEntryType | null>(null);
  const [showMaterialDropdown, setShowMaterialDropdown] = useState(false);
  const [formData, setFormData] = useState({
    party_id: '',
    load_material: '',
    vehicle_number: '',
    loader_company: '',
    bharel_wagon_kg: '',
    kali_wagon_kg: '',
    total_kilometer: '',
    rate_per_km: '',
    rate_per_ton: '',
    entry_date: new Date().toISOString().split('T')[0]
  });

  const [calculated, setCalculated] = useState({
    net_ton: 0,
    total_amount: 0
  });

  useEffect(() => {
    loadParties();
    loadEntries();
  }, []);

  useEffect(() => {
    calculateValues();
  }, [formData.bharel_wagon_kg, formData.kali_wagon_kg, formData.total_kilometer, formData.rate_per_km, formData.rate_per_ton]);

  const calculateValues = () => {
    const bharelKg = parseFloat(formData.bharel_wagon_kg) || 0;
    const kaliKg = parseFloat(formData.kali_wagon_kg) || 0;
    const totalKm = parseFloat(formData.total_kilometer) || 0;
    const ratePerKm = parseFloat(formData.rate_per_km) || 0;
    const ratePerTon = parseFloat(formData.rate_per_ton) || 0;

    const netTon = (bharelKg - kaliKg) / 1000;
    const kmAmount = totalKm * ratePerKm;
    const tonAmount = netTon * ratePerTon;
    const totalAmount = kmAmount + tonAmount;

    setCalculated({
      net_ton: netTon,
      total_amount: totalAmount
    });
  };

  const loadParties = async () => {
    const { data } = await supabase
      .from('parties')
      .select('*')
      .order('name');
    if (data) setParties(data);
  };

  const loadEntries = async () => {
    const { data } = await supabase
      .from('cart_entries')
      .select('*, parties(name)')
      .order('created_at', { ascending: false });

    if (data) {
      setEntries(data.map(entry => ({
        ...entry,
        party_name: (entry.parties as any)?.name || ''
      })));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const entryData = {
      ...formData,
      bharel_wagon_kg: parseFloat(formData.bharel_wagon_kg),
      kali_wagon_kg: parseFloat(formData.kali_wagon_kg),
      total_kilometer: parseFloat(formData.total_kilometer),
      rate_per_km: parseFloat(formData.rate_per_km),
      rate_per_ton: parseFloat(formData.rate_per_ton),
      net_ton: calculated.net_ton,
      total_amount: calculated.total_amount
    };

    if (editingEntry) {
      await supabase
        .from('cart_entries')
        .update(entryData)
        .eq('id', editingEntry.id);
    } else {
      await supabase
        .from('cart_entries')
        .insert([entryData]);
    }

    resetForm();
    loadEntries();
  };

  const handleEdit = (entry: CartEntryType) => {
    setEditingEntry(entry);
    setFormData({
      party_id: entry.party_id,
      load_material: entry.load_material,
      vehicle_number: entry.vehicle_number || '',
      loader_company: entry.loader_company || '',
      bharel_wagon_kg: entry.bharel_wagon_kg.toString(),
      kali_wagon_kg: entry.kali_wagon_kg.toString(),
      total_kilometer: entry.total_kilometer.toString(),
      rate_per_km: entry.rate_per_km.toString(),
      rate_per_ton: entry.rate_per_ton.toString(),
      entry_date: entry.entry_date
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('શું તમે ખરેખર આ એન્ટ્રીને ડિલીટ કરવા માંગો છો?')) {
      await supabase.from('cart_entries').delete().eq('id', id);
      loadEntries();
    }
  };

  const resetForm = () => {
    setFormData({
      party_id: '',
      load_material: '',
      vehicle_number: '',
      loader_company: '',
      bharel_wagon_kg: '',
      kali_wagon_kg: '',
      total_kilometer: '',
      rate_per_km: '',
      rate_per_ton: '',
      entry_date: new Date().toISOString().split('T')[0]
    });
    setCalculated({ net_ton: 0, total_amount: 0 });
    setShowForm(false);
    setEditingEntry(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">કાર્ટિંગ એન્ટ્રી</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-orange-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-700 transition-colors shadow-lg"
        >
          <Plus className="w-5 h-5" />
          નવી એન્ટ્રી
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-orange-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-800">
              {editingEntry ? 'એન્ટ્રી એડિટ કરો' : 'નવી એન્ટ્રી ઉમેરો'}
            </h3>
            <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">પાર્ટી પસંદ કરો *</label>
                <select
                  required
                  value={formData.party_id}
                  onChange={(e) => setFormData({ ...formData, party_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="">પાર્ટી પસંદ કરો</option>
                  {parties.map(party => (
                    <option key={party.id} value={party.id}>{party.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">તારીખ *</label>
                <input
                  type="date"
                  required
                  value={formData.entry_date}
                  onChange={(e) => setFormData({ ...formData, entry_date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2 relative">
                <label className="block text-sm font-medium text-gray-700 mb-2">લોડ મટીરીયલ *</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={formData.load_material}
                    onChange={(e) => setFormData({ ...formData, load_material: e.target.value })}
                    onFocus={() => setShowMaterialDropdown(true)}
                    placeholder="સામગ્રી પસંદ કરો અથવા લખો"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                  {showMaterialDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {MATERIAL_OPTIONS.filter(material =>
                        material.toLowerCase().includes(formData.load_material.toLowerCase())
                      ).map((material, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, load_material: material });
                            setShowMaterialDropdown(false);
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-orange-50 transition-colors"
                        >
                          {material}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">વાહન નંબર</label>
                <input
                  type="text"
                  value={formData.vehicle_number}
                  onChange={(e) => setFormData({ ...formData, vehicle_number: e.target.value })}
                  placeholder="GJ-01-AA-1234"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">માલ ભરનાર કંપની નામ</label>
                <input
                  type="text"
                  value={formData.loader_company}
                  onChange={(e) => setFormData({ ...formData, loader_company: e.target.value })}
                  placeholder="કંપની નામ દાખલ કરો"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">ભરેલ વાગન (KG) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.bharel_wagon_kg}
                  onChange={(e) => setFormData({ ...formData, bharel_wagon_kg: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">ખાલી વાગન (KG) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.kali_wagon_kg}
                  onChange={(e) => setFormData({ ...formData, kali_wagon_kg: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2 bg-blue-50 p-4 rounded-lg border-2 border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <Calculator className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold text-blue-900">નેટ વજન (ટન)</span>
                </div>
                <p className="text-3xl font-bold text-blue-600">{calculated.net_ton.toFixed(3)} ટન</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">કુલ કિલોમીટર *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.total_kilometer}
                  onChange={(e) => setFormData({ ...formData, total_kilometer: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">પ્રતિ કિલોમીટર ભાવ (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.rate_per_km}
                  onChange={(e) => setFormData({ ...formData, rate_per_km: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">પ્રતિ ટન ભાવ (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.rate_per_ton}
                  onChange={(e) => setFormData({ ...formData, rate_per_ton: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2 bg-green-50 p-4 rounded-lg border-2 border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <Calculator className="w-5 h-5 text-green-600" />
                  <span className="font-semibold text-green-900">કુલ રકમ</span>
                </div>
                <p className="text-3xl font-bold text-green-600">₹{calculated.total_amount.toFixed(2)}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors font-medium"
              >
                {editingEntry ? 'અપડેટ કરો' : 'સેવ કરો'}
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
                <th className="text-left py-4 px-4 font-semibold text-sm">તારીખ</th>
                <th className="text-left py-4 px-4 font-semibold text-sm">પાર્ટી</th>
                <th className="text-left py-4 px-4 font-semibold text-sm">સામગ્રી</th>
                <th className="text-right py-4 px-4 font-semibold text-sm">નેટ ટન</th>
                <th className="text-right py-4 px-4 font-semibold text-sm">KM</th>
                <th className="text-right py-4 px-4 font-semibold text-sm">કુલ રકમ</th>
                <th className="text-center py-4 px-4 font-semibold text-sm">ક્રિયા</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-b border-gray-100 hover:bg-orange-50 transition-colors">
                  <td className="py-3 px-4 text-sm">{new Date(entry.entry_date).toLocaleDateString('en-GB')}</td>
                  <td className="py-3 px-4 text-sm font-medium">{entry.party_name}</td>
                  <td className="py-3 px-4 text-sm">{entry.load_material}</td>
                  <td className="py-3 px-4 text-sm text-right">{Number(entry.net_ton).toFixed(3)}</td>
                  <td className="py-3 px-4 text-sm text-right">{Number(entry.total_kilometer).toFixed(0)}</td>
                  <td className="py-3 px-4 text-sm text-right font-bold text-green-600">₹{Number(entry.total_amount).toFixed(2)}</td>
                  <td className="py-3 px-4">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(entry)}
                        className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id)}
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
