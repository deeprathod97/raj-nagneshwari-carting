import { useRef } from 'react';
import { Download, Phone, MapPin, Truck } from 'lucide-react';

export default function VisitingCard() {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!cardRef.current) return;

    const element = cardRef.current;
    const printWindow = window.open('', '', 'width=800,height=600');

    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Visiting Card - Jay Nagneshwari Carting</title>
            <style>
              body {
                margin: 0;
                padding: 20px;
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
                background: #f3f4f6;
              }
              @media print {
                body { padding: 0; background: white; }
              }
            </style>
          </head>
          <body>
            ${element.innerHTML}
            <script>
              window.onload = function() {
                window.print();
                setTimeout(function() { window.close(); }, 100);
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">વિઝિટિંગ કાર્ડ</h2>
        <button
          onClick={handleDownload}
          className="bg-orange-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-orange-700 transition-colors shadow-lg"
        >
          <Download className="w-5 h-5" />
          ડાઉનલોડ કરો
        </button>
      </div>

      <div className="flex justify-center items-center p-8">
        <div ref={cardRef} className="w-full max-w-2xl">
          <div className="bg-gradient-to-br from-orange-600 via-orange-500 to-orange-700 rounded-2xl shadow-2xl overflow-hidden">
            <div className="relative p-8">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-32 -mt-32"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full -ml-24 -mb-24"></div>

              <div className="relative z-10">
                <div className="flex items-center gap-6 mb-6">
                  <div className="relative">
                    <img
                      src="https://media-bom2-4.cdn.whatsapp.net/v/t61.24694-24/560402557_1535470711027115_903956226206331657_n.jpg?ccb=11-4&oh=01_Q5Aa2wHNZn3CEsyc_5puMVTIFNyevGw7MkLrLB4IoXqUoRu1eg&oe=690C8ED5&_nc_sid=5e03e0&_nc_cat=102"
                      alt="Jay Nagneshwari Logo"
                      className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.nextElementSibling?.classList.remove('hidden');
                      }}
                    />
                    <div className="w-24 h-24 rounded-full border-4 border-white shadow-lg bg-white hidden flex items-center justify-center">
                      <Truck className="w-12 h-12 text-orange-600" />
                    </div>
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold text-white mb-2">જય નાગનેશ્વરી કાર્ટિંગ</h1>
                    <p className="text-orange-100 text-lg">કપાસી અને માટી સપ્લાયર</p>
                  </div>
                </div>

                <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-6 mb-6">
                  <h2 className="text-3xl font-bold text-white mb-2">Deep Rathod</h2>
                  <p className="text-orange-100 text-xl">માલિક</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-white bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
                    <Phone className="w-6 h-6 text-orange-200 flex-shrink-0" />
                    <span className="text-lg">+91 XXXXX XXXXX</span>
                  </div>

                  <div className="flex items-center gap-3 text-white bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
                    <MapPin className="w-6 h-6 text-orange-200 flex-shrink-0" />
                    <span className="text-lg">Gujarat, India</span>
                  </div>

                  <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-4">
                    <p className="text-orange-100 text-sm mb-1">GST નંબર:</p>
                    <p className="text-white text-lg font-semibold">24945KBOO60O1Z</p>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-white border-opacity-20">
                  <p className="text-orange-100 text-center text-sm">
                    વિશ્વસનીય અને ઝડપી સેવા | Reliable & Fast Service
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
            <img
              src="https://lh3.googleusercontent.com/gg-dl/ABS2GSlsAXfrfFc0NPXLCx8fYPQdxW_XZOvkv1dFUGEGSVWEOKhcUblHP5Ba9qbapRmuWz-M6GOkeedTgR8b08DxOJEuTOZNGnP4EATmluOwZpaf3LRTBTKv0YNZGc8w0v2ndJXbg-uQjmKkTAODa5fBS6JVz54Zf9Sw7fEr7fvtPk2-qVg5xw=s1024-rj"
              alt="Company Image"
              className="w-full h-64 object-cover rounded-lg"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
