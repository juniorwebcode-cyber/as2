import React, { useState, useMemo } from 'react';
import { Category, Establishment, Reservation } from './types';
import { useVivaStore } from './lib/store';
import { Navbar } from './components/Navbar';
import { SplashScreen } from './components/SplashScreen';
import { CategoryFilter } from './components/CategoryFilter';
import { EstablishmentCard } from './components/EstablishmentCard';
import { EstablishmentDetailModal } from './components/EstablishmentDetailModal';
import { ReservationModal } from './components/ReservationModal';
import { MyReservationsModal } from './components/MyReservationsModal';
import { AdminModal } from './components/AdminModal';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { Footer } from './components/Footer';
import { VIVAI_WHATSAPP_NUMBER } from './lib/utils';
import { 
  Sparkles, 
  MapPin, 
  Search, 
  SlidersHorizontal,
  Compass,
  ArrowRight,
  ShieldCheck,
  Phone
} from 'lucide-react';

export default function App() {
  const { categories, establishments, reservations, favorites, isSyncing, actions } = useVivaStore();

  // Navigation & Search States
  const [selectedCategory, setSelectedCategory] = useState<Category | 'Todos'>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [filterPriceType, setFilterPriceType] = useState<'all' | 'per_person' | 'full_day'>('all');

  // Modals state
  const [selectedEstablishment, setSelectedEstablishment] = useState<Establishment | null>(null);
  const [reservationTarget, setReservationTarget] = useState<{
    establishment: Establishment;
    date?: string;
  } | null>(null);
  const [isMyReservationsOpen, setIsMyReservationsOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  // Extract unique cities for city filter
  const availableCities = useMemo(() => {
    const cities = new Set<string>();
    establishments.forEach((e) => cities.add(e.city));
    return Array.from(cities);
  }, [establishments]);

  // Filter establishments based on category, search, city, and price type
  const filteredEstablishments = useMemo(() => {
    return establishments.filter((est) => {
      // Must be active (treat undefined/null as active true)
      if (est.active === false) return false;

      // Category filter
      if (selectedCategory !== 'Todos' && est.category !== selectedCategory) {
        return false;
      }

      // City filter
      if (selectedCity !== 'all' && est.city !== selectedCity) {
        return false;
      }

      // Price type filter
      if (filterPriceType !== 'all' && est.priceType !== filterPriceType) {
        return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inName = est.name.toLowerCase().includes(q);
        const inCity = est.city.toLowerCase().includes(q);
        const inCategory = est.category.toLowerCase().includes(q);
        const inDesc = est.description.toLowerCase().includes(q);
        const inStructure = est.structure.some((s) => s.toLowerCase().includes(q));

        if (!inName && !inCity && !inCategory && !inDesc && !inStructure) {
          return false;
        }
      }

      return true;
    });
  }, [establishments, selectedCategory, selectedCity, filterPriceType, searchQuery]);

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans text-slate-800 selection:bg-[#D4A017]/20 w-full max-w-full overflow-x-hidden">
      {/* 6-Second High Performance Splash Entrance Animation & Image Preloader */}
      {showSplash && (
        <SplashScreen
          establishments={establishments}
          onComplete={() => setShowSplash(false)}
        />
      )}
      
      {/* Top Navbar */}
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenMyReservations={() => setIsMyReservationsOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenInstallApp={() => setIsInstallModalOpen(true)}
        reservationsCount={reservations.length}
      />

      {/* Category Navigation */}
      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        priceTypeFilter={filterPriceType}
        onPriceTypeFilterChange={setFilterPriceType}
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
        cities={availableCities}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-10 space-y-6">
        
        {/* Results Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {selectedCategory === 'Todos' ? 'Descubra os melhores refúgios' : selectedCategory}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Exibindo <strong>{filteredEstablishments.length}</strong> {filteredEstablishments.length === 1 ? 'local disponível' : 'locais disponíveis'} para reserva imediata
            </p>
          </div>

          {/* Active filters clear button */}
          {(selectedCategory !== 'Todos' || selectedCity !== 'all' || filterPriceType !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedCategory('Todos');
                setSelectedCity('all');
                setFilterPriceType('all');
                setSearchQuery('');
              }}
              className="text-xs font-bold text-[#00B4D8] hover:text-[#0077B6] transition-colors flex items-center gap-1"
            >
              <span>Limpar filtros</span>
            </button>
          )}
        </div>

        {/* Cards Grid */}
        {filteredEstablishments.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center space-y-4 max-w-lg mx-auto shadow-sm">
            <div className="w-14 h-14 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mx-auto shadow-inner">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Nenhum local encontrado
            </h3>
            <p className="text-xs text-slate-500">
              Tente buscar por outro termo, escolher outra categoria ou redefinir seus filtros.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('Todos');
                setSelectedCity('all');
                setFilterPriceType('all');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 rounded-full bg-slate-900 text-white text-xs font-bold shadow-md hover:bg-[#D4A017] transition-all"
            >
              Ver todos os locais
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredEstablishments.map((establishment) => (
              <EstablishmentCard
                key={establishment.id}
                establishment={establishment}
                isFavorite={favorites.includes(establishment.id)}
                onToggleFavorite={() => actions.toggleFavorite(establishment.id)}
                onSelect={(est) => setSelectedEstablishment(est)}
                onRequestReservation={(est) => setReservationTarget({ establishment: est })}
              />
            ))}
          </div>
        )}

      </main>

      {/* Establishment Detail Modal */}
      {selectedEstablishment && (
        <EstablishmentDetailModal
          establishment={selectedEstablishment}
          onClose={() => setSelectedEstablishment(null)}
          onRequestReservation={(est, date) => {
            setSelectedEstablishment(null);
            setReservationTarget({ establishment: est, date });
          }}
        />
      )}

      {/* Reservation Request Modal */}
      {reservationTarget && (
        <ReservationModal
          establishment={reservationTarget.establishment}
          initialDate={reservationTarget.date}
          onClose={() => setReservationTarget(null)}
          onSuccess={(res) => {
            // Success view handled inside modal
          }}
        />
      )}

      {/* My Reservations Modal */}
      {isMyReservationsOpen && (
        <MyReservationsModal
          onClose={() => setIsMyReservationsOpen(false)}
        />
      )}

      {/* Admin Panel Modal */}
      {isAdminOpen && (
        <AdminModal
          onClose={() => setIsAdminOpen(false)}
        />
      )}

      {/* Floating WhatsApp Action Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <a
          href={`https://wa.me/${VIVAI_WHATSAPP_NUMBER.replace(/\D/g, '')}?text=${encodeURIComponent('Olá equipe VIVAÍ! Gostaria de informações sobre as reservas.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#25D366] text-white p-4 rounded-full shadow-2xl flex items-center justify-center cursor-pointer hover:scale-110 transition-transform active:scale-95 group"
          title="Fale conosco no WhatsApp"
          aria-label="Atendimento via WhatsApp"
        >
          <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </a>
      </div>

      {/* PWA Install Banner */}
      <PWAInstallBanner
        forceOpen={isInstallModalOpen}
        onCloseForceOpen={() => setIsInstallModalOpen(false)}
      />

      {/* Footer */}
      <Footer
        onOpenAdmin={() => setIsAdminOpen(true)}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
        onOpenInstallApp={() => setIsInstallModalOpen(true)}
      />

    </div>
  );
}
