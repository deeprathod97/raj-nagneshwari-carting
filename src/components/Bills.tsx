import { useState, useEffect, useRef } from 'react';
import { supabase, Party, CartEntry, Payment } from '../lib/supabase';
import { FileText, Download, Printer, FileSpreadsheet } from 'lucide-react';

export default function Bills() {
  const [parties, setParties] = useState<Party[]>([]);
  const [selectedParty, setSelectedParty] = useState('');
  const [entries, setEntries] = useState<CartEntry[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [showBill, setShowBill] = useState(false);
  const billRef = useRef<HTMLDivElement>(null);

  const exportBillToExcel = () => {
    if (!selectedPartyData) return;

    const headers = [
      'પાર્ટી નામ',
      'મોબાઇલ',
      'સરનામું',
      'તારીખ',
      'સામગ્રી',
      'વાહન નંબર',
      'લોડર કંપની',
      'ભરેલ વાગન (KG)',
      'ખાલી વાગન (KG)',
      'નેટ ટન',
      'કિલોમીટર',
      'રેટ/KM',
      'રેટ/ટન',
      'કુલ રકમ'
    ];

    const entriesData = entries.map(entry => [
      selectedPartyData.name,
      selectedPartyData.mobile,
      selectedPartyData.address || '',
      new Date(entry.entry_date).toLocaleDateString('en-GB'),
      entry.load_material,
      entry.vehicle_number || '',
      entry.loader_company || '',
      entry.bharel_wagon_kg,
      entry.kali_wagon_kg,
      Number(entry.net_ton).toFixed(3),
      Number(entry.total_kilometer).toFixed(2),
      Number(entry.rate_per_km).toFixed(2),
      Number(entry.rate_per_ton).toFixed(2),
      Number(entry.total_amount).toFixed(2)
    ]);

    const summaryRows = [
      [],
      ['કુલ રકમ', '', '', '', '', '', '', '', '', '', '', '', '', totalAmount.toFixed(2)],
      ['ચૂકવેલ રકમ', '', '', '', '', '', '', '', '', '', '', '', '', totalPaid.toFixed(2)],
      ['બાકી રકમ', '', '', '', '', '', '', '', '', '', '', '', '', balance.toFixed(2)]
    ];

    const csv = [
      headers.join(','),
      ...entriesData.map(row => row.map(cell => `"${cell}"`).join(',')),
      ...summaryRows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `બિલ_${selectedPartyData.name}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    loadParties();
  }, []);

  useEffect(() => {
    if (selectedParty) {
      loadPartyData(selectedParty);
    }
  }, [selectedParty]);

  const loadParties = async () => {
    const { data } = await supabase
      .from('parties')
      .select('*')
      .order('name');
    if (data) setParties(data);
  };

  const loadPartyData = async (partyId: string) => {
    const { data: entriesData } = await supabase
      .from('cart_entries')
      .select('*')
      .eq('party_id', partyId)
      .order('entry_date', { ascending: false });

    const { data: paymentsData } = await supabase
      .from('payments')
      .select('*')
      .eq('party_id', partyId)
      .order('payment_date', { ascending: false });

    if (entriesData) setEntries(entriesData);
    if (paymentsData) setPayments(paymentsData);
  };

  const selectedPartyData = parties.find(p => p.id === selectedParty);

  const totalAmount = entries.reduce((sum, entry) => sum + Number(entry.total_amount), 0);
  const totalPaid = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const balance = totalAmount - totalPaid;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!billRef.current) return;

    const element = billRef.current;
    const printWindow = window.open('', '', 'width=800,height=600');

    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>બિલ - ${selectedPartyData?.name}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              th, td { border: 1px solid #000; padding: 8px; text-align: left; }
              th { background-color: #f3f4f6; }
              .text-right { text-align: right; }
              .font-bold { font-weight: bold; }
              .text-2xl { font-size: 24px; }
              .text-xl { font-size: 20px; }
              .text-lg { font-size: 18px; }
              .mb-4 { margin-bottom: 16px; }
              .mb-6 { margin-bottom: 24px; }
              .border-t { border-top: 2px solid #000; }
              .pt-4 { padding-top: 16px; }
            </style>
          </head>
          <body>
            ${element.innerHTML}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">બિલ જનરેટ કરો</h2>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">પાર્ટી પસંદ કરો</label>
          <select
            value={selectedParty}
            onChange={(e) => {
              setSelectedParty(e.target.value);
              setShowBill(e.target.value !== '');
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="">પાર્ટી પસંદ કરો</option>
            {parties.map(party => (
              <option key={party.id} value={party.id}>{party.name}</option>
            ))}
          </select>
        </div>

        {showBill && selectedPartyData && (
          <>
            <div className="flex gap-3 mb-6 print:hidden flex-wrap">
              <button
                onClick={handlePrint}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
              >
                <Printer className="w-5 h-5" />
                પ્રિન્ટ કરો
              </button>
              <button
                onClick={handleDownloadPDF}
                className="bg-green-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition-colors"
              >
                <Download className="w-5 h-5" />
                PDF ડાઉનલોડ કરો
              </button>
              <button
                onClick={exportBillToExcel}
                className="bg-emerald-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition-colors"
              >
                <FileSpreadsheet className="w-5 h-5" />
                Excel ડાઉનલોડ કરો
              </button>
            </div>

            <div ref={billRef} className="border-2 border-gray-300 p-8 rounded-lg">
              <div className="text-center mb-6 border-b-2 border-gray-300 pb-6">
                <h1 className="text-3xl font-bold text-orange-600 mb-2">જય નાગનેશ્વરી કાર્ટિંગ</h1>
                <p className="text-gray-600">કપાસી અને માટી સપ્લાયર</p>
                <p className="text-sm text-gray-600">માલિક: Deep Rathod</p>
                <p className="text-sm text-gray-600">GST: 24945KBOO60O1Z</p>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-2">પાર્ટી વિગતો:</h3>
                <p><strong>નામ:</strong> {selectedPartyData.name}</p>
                <p><strong>મોબાઇલ:</strong> {selectedPartyData.mobile}</p>
                <p><strong>સરનામું:</strong> {selectedPartyData.address}</p>
                <p><strong>બિલ તારીખ:</strong> {new Date().toLocaleDateString('en-GB')}</p>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-4">કાર્ટિંગ વિગતો:</h3>
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-4 py-2 text-left">તારીખ</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">સામગ્રી</th>
                      <th className="border border-gray-300 px-4 py-2 text-right">નેટ ટન</th>
                      <th className="border border-gray-300 px-4 py-2 text-right">KM</th>
                      <th className="border border-gray-300 px-4 py-2 text-right">રકમ (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => (
                      <tr key={entry.id}>
                        <td className="border border-gray-300 px-4 py-2">{new Date(entry.entry_date).toLocaleDateString('en-GB')}</td>
                        <td className="border border-gray-300 px-4 py-2">{entry.load_material}</td>
                        <td className="border border-gray-300 px-4 py-2 text-right">{Number(entry.net_ton).toFixed(3)}</td>
                        <td className="border border-gray-300 px-4 py-2 text-right">{Number(entry.total_kilometer).toFixed(0)}</td>
                        <td className="border border-gray-300 px-4 py-2 text-right font-semibold">{Number(entry.total_amount).toFixed(2)}</td>
                      </tr>
                    ))}
                    <tr className="bg-gray-100 font-bold">
                      <td colSpan={4} className="border border-gray-300 px-4 py-2 text-right">કુલ રકમ:</td>
                      <td className="border border-gray-300 px-4 py-2 text-right">₹{totalAmount.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {payments.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-4">ચૂકવણી વિગતો:</h3>
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-300 px-4 py-2 text-left">તારીખ</th>
                        <th className="border border-gray-300 px-4 py-2 text-left">પ્રકાર</th>
                        <th className="border border-gray-300 px-4 py-2 text-right">રકમ (₹)</th>
                        <th className="border border-gray-300 px-4 py-2 text-left">નોંધ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((payment) => (
                        <tr key={payment.id}>
                          <td className="border border-gray-300 px-4 py-2">{new Date(payment.payment_date).toLocaleDateString('en-GB')}</td>
                          <td className="border border-gray-300 px-4 py-2">{payment.payment_mode}</td>
                          <td className="border border-gray-300 px-4 py-2 text-right font-semibold">{Number(payment.amount).toFixed(2)}</td>
                          <td className="border border-gray-300 px-4 py-2">{payment.remarks || '-'}</td>
                        </tr>
                      ))}
                      <tr className="bg-gray-100 font-bold">
                        <td colSpan={2} className="border border-gray-300 px-4 py-2 text-right">કુલ ચૂકવણી:</td>
                        <td className="border border-gray-300 px-4 py-2 text-right">₹{totalPaid.toFixed(2)}</td>
                        <td className="border border-gray-300 px-4 py-2"></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              <div className="border-t-2 border-gray-300 pt-4">
                <div className="flex justify-between items-center">
                  <div className="text-lg">
                    <p className="font-semibold">બાકી રકમ:</p>
                  </div>
                  <div className="text-3xl font-bold text-red-600">
                    ₹{balance.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-300 text-center text-sm text-gray-600">
                <p>આભાર! તમારા વ્યવસાય માટે આભારી છીએ.</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
