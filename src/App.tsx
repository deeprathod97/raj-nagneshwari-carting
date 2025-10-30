import { useState, useEffect } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import PartyManagement from './components/PartyManagement';
import CartEntry from './components/CartEntry';
import Payments from './components/Payments';
import Bills from './components/Bills';
import VisitingCard from './components/VisitingCard';
import InstallPrompt from './components/InstallPrompt';
import { LayoutDashboard, Users, Package, IndianRupee, FileText, CreditCard, WifiOff, Wifi } from 'lucide-react';
import { SyncManager } from './lib/syncManager';
import { offlineStorage } from './lib/offlineStorage';

type ViewType = 'dashboard' | 'parties' | 'entries' | 'payments' | 'bills' | 'card';

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingSync, setPendingSync] = useState(0);

  useEffect(() => {
    SyncManager.startAutoSync();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const interval = setInterval(() => {
      setPendingSync(offlineStorage.getPendingSync().length);
    }, 1000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const menuItems = [
    { id: 'dashboard' as ViewType, label: 'ડેશબોર્ડ', icon: LayoutDashboard },
    { id: 'parties' as ViewType, label: 'પાર્ટીઓ', icon: Users },
    { id: 'entries' as ViewType, label: 'કાર્ટિંગ એન્ટ્રી', icon: Package },
    { id: 'payments' as ViewType, label: 'ચૂકવણી', icon: IndianRupee },
    { id: 'bills' as ViewType, label: 'બિલ', icon: FileText },
    { id: 'card' as ViewType, label: 'વિઝિટિંગ કાર્ડ', icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50">
      <Header />

      {!isOnline && (
        <div className="bg-yellow-500 text-white py-2 px-4 text-center">
          <div className="container mx-auto flex items-center justify-center gap-2">
            <WifiOff className="w-5 h-5" />
            <span className="font-medium">ઓફલાઈન મોડ - તમારા ડેટા સ્થાનિક રીતે સેવ થશે</span>
            {pendingSync > 0 && (
              <span className="bg-white text-yellow-600 px-2 py-1 rounded-full text-xs font-bold">
                {pendingSync} સિંક બાકી
              </span>
            )}
          </div>
        </div>
      )}

      {isOnline && pendingSync > 0 && (
        <div className="bg-blue-500 text-white py-2 px-4 text-center">
          <div className="container mx-auto flex items-center justify-center gap-2">
            <Wifi className="w-5 h-5" />
            <span className="font-medium">સિંક થઈ રહ્યું છે... {pendingSync} આઈટમ બાકી</span>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-4 sticky top-6">
              <nav className="space-y-2">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentView(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                        currentView === item.id
                          ? 'bg-orange-600 text-white shadow-md'
                          : 'text-gray-700 hover:bg-orange-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          <main className="lg:col-span-4">
            {currentView === 'dashboard' && <Dashboard />}
            {currentView === 'parties' && <PartyManagement />}
            {currentView === 'entries' && <CartEntry />}
            {currentView === 'payments' && <Payments />}
            {currentView === 'bills' && <Bills />}
            {currentView === 'card' && <VisitingCard />}
          </main>
        </div>
      </div>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-gray-600">
          <p className="text-sm">© 2024 જય નાગનેશ્વરી કાર્ટિંગ. બધા હક્કો સુરક્ષિત.</p>
          <p className="text-xs mt-1">વિકસિત ભારતમાં</p>
        </div>
      </footer>

      <InstallPrompt />
    </div>
  );
}

export default App;
