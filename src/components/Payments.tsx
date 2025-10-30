import { useState, useEffect } from 'react';
import { supabase, Party, Payment as PaymentType } from '../lib/supabase';
import { Plus, Edit, Trash2, X, IndianRupee } from 'lucide-react';

export default function Payments() {
  const [parties, setParties] = useState<Party[]>([]);
  const [payments, setPayments] = useState<(PaymentType & { party_name: string })[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentType | null>(null);
  const [formData, setFormData] = useState({
    party_id: '',
    amount: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_mode: 'Cash',
    remarks: ''
  });

  useEffect(() => {
    loadParties();
    loadPayments();
  }, []);

  const loadParties = async () => {
    const { data } = await supabase
      .from('parties')
      .select('*')
      .order('name');
    if (data) setParties(data);
  };

  const loadPayments = async () => {
    const { data } = await supabase
      .from('payments')
      .select('*, parties(name)')
      .order('created_at', { ascending: false });

    if (data) {
      setPayments(data.map(payment => ({
        ...payment,
        party_name: (payment.parties as any)?.name || ''
      })));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const paymentData = {
      ...formData,
      amount: parseFloat(formData.amount)
    };

    if (editingPayment) {
      await supabase
        .from('payments')
        .update(paymentData)
        .eq('id', editingPayment.id);
    } else {
      await supabase
        .from('payments')
        .insert([paymentData]);
    }

    resetForm();
    loadPayments();
  };

  const handleEdit = (payment: PaymentType) => {
    setEditingPayment(payment);
    setFormData({
      party_id: payment.party_id,
      amount: payment.amount.toString(),
      payment_date: payment.payment_date,
      payment_mode: payment.payment_mode,
      remarks: payment.remarks || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('શું તમે ખરેખર આ ચૂકવણીને ડિલીટ કરવા માંગો છો?')) {
      await supabase.from('payments').delete().eq('id', id);
      loadPayments();
    }
  };

  const resetForm = () => {
    setFormData({
      party_id: '',
      amount: '',
      payment_date: new Date().toISOString().split('T')[0],
      payment_mode: 'Cash',
      remarks: ''
    });
    setShowForm(false);
    setEditingPayment(null);
  };

  const totalPayments = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">ચૂકવણી મેનેજમેન્ટ</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-orange-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-700 transition-colors shadow-lg"
        >
          <Plus className="w-5 h-5" />
          નવી ચૂકવણી
        </button>
      </div>

      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-green-100 text-sm">કુલ ચૂકવેલ રકમ</p>
            <p className="text-4xl font-bold mt-2">₹{totalPayments.toFixed(2)}</p>
          </div>
          <IndianRupee className="w-16 h-16 text-green-200" />
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-orange-200">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-800">
              {editingPayment ? 'ચૂકવણી એડિટ કરો' : 'નવી ચૂકવણી ઉમેરો'}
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
                <label className="block text-sm font-medium text-gray-700 mb-2">રકમ (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">ચૂકવણી તારીખ *</label>
                <input
                  type="date"
                  required
                  value={formData.payment_date}
                  onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">ચૂકવણી પ્રકાર *</label>
                <select
                  required
                  value={formData.payment_mode}
                  onChange={(e) => setFormData({ ...formData, payment_mode: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="Cash">રોકડ (Cash)</option>
                  <option value="Online">ઓનલાઈન (Online)</option>
                  <option value="Cheque">ચેક (Cheque)</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">નોંધ</label>
                <textarea
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-colors font-medium"
              >
                {editingPayment ? 'અપડેટ કરો' : 'સેવ કરો'}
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
                <th className="text-left py-4 px-4 font-semibold">તારીખ</th>
                <th className="text-left py-4 px-4 font-semibold">પાર્ટી નામ</th>
                <th className="text-right py-4 px-4 font-semibold">રકમ</th>
                <th className="text-left py-4 px-4 font-semibold">પ્રકાર</th>
                <th className="text-left py-4 px-4 font-semibold">નોંધ</th>
                <th className="text-center py-4 px-4 font-semibold">ક્રિયા</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-b border-gray-100 hover:bg-orange-50 transition-colors">
                  <td className="py-3 px-4">{new Date(payment.payment_date).toLocaleDateString('en-GB')}</td>
                  <td className="py-3 px-4 font-medium">{payment.party_name}</td>
                  <td className="py-3 px-4 text-right font-bold text-green-600">₹{Number(payment.amount).toFixed(2)}</td>
                  <td className="py-3 px-4">{payment.payment_mode}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{payment.remarks || '-'}</td>
                  <td className="py-3 px-4">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(payment)}
                        className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(payment.id)}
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
