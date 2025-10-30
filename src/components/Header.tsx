import { Truck } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-gradient-to-r from-orange-600 to-orange-700 text-white shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src="https://media-bom2-4.cdn.whatsapp.net/v/t61.24694-24/560402557_1535470711027115_903956226206331657_n.jpg?ccb=11-4&oh=01_Q5Aa2wHNZn3CEsyc_5puMVTIFNyevGw7MkLrLB4IoXqUoRu1eg&oe=690C8ED5&_nc_sid=5e03e0&_nc_cat=102"
              alt="Jay Nagneshwari Logo"
              className="w-16 h-16 rounded-full border-4 border-white shadow-lg object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
            <Truck className="w-16 h-16 hidden" />
            <div>
              <h1 className="text-3xl font-bold">જય નાગનેશ્વરી કાર્ટિંગ</h1>
              <p className="text-orange-100 text-sm">કપશી અને માટી અને રેતી સપ્લાયર</p>
              <p className="text-orange-100 text-xs">GST: 24945KBOO60O1Z</p>
            </div>
          </div>
          <div className="text-right hidden md:block">
            <p className="font-semibold text-lg">Deep Rathod</p>
            <p className="text-orange-100 text-sm">માલિક</p>
          </div>
        </div>
      </div>
    </header>
  );
}
