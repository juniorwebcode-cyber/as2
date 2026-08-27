import React, { useState, useMemo } from 'react';
import { 
  Establishment, 
  Reservation, 
  ReservationStatus, 
  Category, 
  CategoryItem,
  PriceType,
  PixKeyType 
} from '../types';
import { useVivaStore } from '../lib/store';
import { 
  AVAILABLE_CATEGORY_ICONS, 
  getCategoryIcon, 
  IconDefinition 
} from '../lib/icons';
import { 
  formatCurrency, 
  formatDateBR, 
  formatPhone, 
  VIVAI_WHATSAPP_NUMBER 
} from '../lib/utils';
import { 
  X, 
  Lock, 
  LogOut, 
  LayoutDashboard, 
  Calendar, 
  Building2, 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Send, 
  Users, 
  ShieldCheck, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  AlertCircle, 
  ToggleLeft, 
  ToggleRight, 
  Sparkles, 
  Search, 
  Filter, 
  Tag, 
  Image as ImageIcon, 
  Check, 
  DollarSign, 
  Star, 
  Phone, 
  MapPin, 
  Info, 
  FileText, 
  Shield, 
  ArrowUp, 
  ArrowDown, 
  HelpCircle 
} from 'lucide-react';
import { EstablishmentPhotoManager } from './EstablishmentPhotoManager';

interface AdminModalProps {
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({ onClose }) => {
  const { 
    categories,
    establishments, 
    reservations, 
    isAdmin, 
    adminUser, 
    getAvailability, 
    actions 
  } = useVivaStore();

  // Login form state
  const [email, setEmail] = useState('admin@x.com');
  const [password, setPassword] = useState('admin4321');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Active dashboard tab
  const [activeTab, setActiveTab] = useState<'reservations' | 'establishments' | 'categories' | 'calendar' | 'settings'>('reservations');

  // Reservations Filter
  const [reservationStatusFilter, setReservationStatusFilter] = useState<string>('all');
  const [resSearch, setResSearch] = useState('');
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);

  // Establishments Filter & Editor State
  const [estSearch, setEstSearch] = useState('');
  const [editingEst, setEditingEst] = useState<Establishment | null>(null);
  const [isCreatingEst, setIsCreatingEst] = useState(false);
  const [newStructureTag, setNewStructureTag] = useState('');
  const [newRuleTag, setNewRuleTag] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');

  // Categories CRUD State
  const [catSearch, setCatSearch] = useState('');
  const [editingCat, setEditingCat] = useState<CategoryItem | null>(null);
  const [isCreatingCat, setIsCreatingCat] = useState(false);
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const [iconPickerFilter, setIconPickerFilter] = useState<string>('all');
  const [iconPickerSearch, setIconPickerSearch] = useState('');

  // Calendar management state
  const [selectedEstForCalendar, setSelectedEstForCalendar] = useState<string>(establishments[0]?.id || '');
  const [calendarMonthOffset, setCalendarMonthOffset] = useState(0);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    const res = await actions.loginAdmin(email, password);
    if (!res.success) {
      setLoginError(res.error || 'Credenciais inválidas');
    }
    setIsLoggingIn(false);
  };

  // Filtered reservations
  const filteredReservations = reservations.filter((r) => {
    const matchesStatus = reservationStatusFilter === 'all' || r.status === reservationStatusFilter;
    const q = resSearch.toLowerCase();
    const matchesSearch = !q || 
      r.id.toLowerCase().includes(q) || 
      r.customerName.toLowerCase().includes(q) || 
      r.customerPhone.includes(q) ||
      r.establishmentName.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  // Filtered establishments
  const filteredEstablishments = establishments.filter((est) => {
    const q = estSearch.toLowerCase();
    return !q || 
      est.name.toLowerCase().includes(q) || 
      est.city.toLowerCase().includes(q) || 
      est.category.toLowerCase().includes(q);
  });

  // Filtered categories
  const filteredCategories = categories.filter((cat) => {
    const q = catSearch.toLowerCase();
    return !q || 
      cat.name.toLowerCase().includes(q) || 
      (cat.label && cat.label.toLowerCase().includes(q)) || 
      (cat.description && cat.description.toLowerCase().includes(q));
  });

  // Filtered icons in picker
  const filteredIcons = useMemo(() => {
    return AVAILABLE_CATEGORY_ICONS.filter((item) => {
      const matchesCategory = iconPickerFilter === 'all' || item.category === iconPickerFilter;
      const q = iconPickerSearch.toLowerCase();
      const matchesSearch = !q || 
        item.name.toLowerCase().includes(q) || 
        item.label.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [iconPickerFilter, iconPickerSearch]);

  // Calendar logic for selected establishment
  const currentEst = establishments.find(e => e.id === selectedEstForCalendar) || establishments[0];
  const today = new Date();
  const targetCalDate = new Date(today.getFullYear(), today.getMonth() + calendarMonthOffset, 1);
  const monthName = targetCalDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(targetCalDate.getFullYear(), targetCalDate.getMonth() + 1, 0).getDate();
  const firstDayOfWeek = targetCalDate.getDay();

  // Structure suggestions
  const STRUCTURE_SUGGESTIONS = [
    'Piscina Adulto e Infantil',
    'Churrasqueira / Área Gourmet',
    'Wi-Fi Gratuito',
    'Estacionamento Privativo',
    'Duchas e Vestiários',
    'Restaurante / Bar',
    'Deck Náutico / Píer',
    'Ar Condicionado',
    'Cozinha Equipada',
    'Trilhas Ecológicas',
    'Salva-Vidas',
    'Área de Fogueira',
    'Campo de Futebol / Vôlei',
    'Banheira de Hidromassagem'
  ];

  // Rules suggestions
  const RULES_SUGGESTIONS = [
    'Proibido som automotivo e caixas de som de alta potência',
    'Proibido entrada de garrafas e recipientes de vidro',
    'Obrigatório recolher todo o lixo produzido',
    'Permitido animais de pequeno porte com coleira',
    'Horário de silêncio a partir das 22:00',
    'Proibido acender fogueiras fora dos locais autorizados',
    'Crianças devem estar sempre acompanhadas por responsáveis'
  ];

  // Helper to count establishments in a category
  const getCategoryCount = (categoryName: string) => {
    return establishments.filter(e => e.category === categoryName).length;
  };

  // LOGIN SCREEN
  if (!isAdmin) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl border border-stone-200 space-y-6 relative animate-in zoom-in-95 duration-200">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-[#2D6A4F] flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-stone-900 font-serif">
              Painel Administrativo VIVAÍ
            </h2>
            <p className="text-xs text-stone-500">
              Acesso total para gestão de estabelecimentos, categorias, reservas, calendário e configurações.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                E-mail Administrativo
              </label>
              <input
                id="admin-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Senha de Acesso
              </label>
              <input
                id="admin-password-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none font-medium"
              />
            </div>

            <button
              id="admin-login-submit-btn"
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 rounded-xl bg-[#2D6A4F] hover:bg-[#22543d] text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 ring-2 ring-[#D4A017]/40 cursor-pointer"
            >
              <Lock className="w-4 h-4 text-[#F4C430]" />
              <span>{isLoggingIn ? 'ENTRANDO...' : 'ACESSAR PAINEL ADMINISTRATIVO'}</span>
            </button>
          </form>

          <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-[11px] text-stone-600 text-center">
            Acesso padrão: <strong className="text-emerald-900">admin@x.com</strong> / senha:{' '}
            <strong className="text-emerald-900">admin4321</strong>
          </div>
        </div>
      </div>
    );
  }

  // LOGGED-IN ADMIN DASHBOARD
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div 
        id="admin-dashboard-modal"
        className="bg-stone-100 w-full max-w-6xl rounded-3xl overflow-hidden shadow-2xl border border-stone-300 flex flex-col h-[94vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <header className="bg-white border-b border-stone-200 px-6 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#2D6A4F] text-white flex items-center justify-center font-bold text-xs shadow-sm">
              ADM
            </div>
            <div>
              <h1 className="text-base font-extrabold text-stone-900 leading-tight">
                Painel Geral de Controle — VIVAÍ Reservas
              </h1>
              <span className="text-[11px] text-emerald-800 font-medium">
                Logado como: {adminUser?.email} (Acesso Total de Edição)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => actions.logoutAdmin()}
              className="px-3 py-1.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center cursor-pointer"
              aria-label="Fechar painel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Tab Navigation */}
        <nav className="bg-white border-b border-stone-200 px-6 flex items-center gap-2 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('reservations')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === 'reservations'
                ? 'border-[#2D6A4F] text-[#2D6A4F]'
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Reservas ({reservations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('establishments')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === 'establishments'
                ? 'border-[#2D6A4F] text-[#2D6A4F]'
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Estabelecimentos ({establishments.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === 'categories'
                ? 'border-[#2D6A4F] text-[#2D6A4F]'
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>Categorias & Ícones ({categories.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === 'calendar'
                ? 'border-[#2D6A4F] text-[#2D6A4F]'
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Calendário & Vagas</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
              activeTab === 'settings'
                ? 'border-[#2D6A4F] text-[#2D6A4F]'
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Sistema & Dados</span>
          </button>
        </nav>

        {/* Tab Content Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          
          {/* TAB 1: RESERVATIONS */}
          {activeTab === 'reservations' && (
            <div className="space-y-4">
              {/* Search & Filter Header */}
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="relative w-full md:w-80">
                  <input
                    type="text"
                    placeholder="Filtrar por nome, WhatsApp, código..."
                    value={resSearch}
                    onChange={(e) => setResSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none"
                  />
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>

                {/* Status Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                  {['all', 'Solicitação recebida', 'Aguardando pagamento', 'Pagamento confirmado', 'Reserva confirmada', 'Cancelada', 'Concluída'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setReservationStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                        reservationStatusFilter === status
                          ? 'bg-[#2D6A4F] text-white shadow-xs'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {status === 'all' ? 'Todas' : status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reservations List */}
              <div className="space-y-3">
                {filteredReservations.length === 0 ? (
                  <div className="bg-white p-12 text-center rounded-2xl border border-stone-200 text-stone-500 text-xs">
                    Nenhuma reserva encontrada para este filtro.
                  </div>
                ) : (
                  filteredReservations.map((res) => (
                    <div
                      key={res.id}
                      className="bg-white p-5 rounded-2xl border border-stone-200 hover:border-stone-300 shadow-xs space-y-4"
                    >
                      {/* Top bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-extrabold text-xs text-[#2D6A4F] bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                            #{res.id}
                          </span>
                          <span className="font-bold text-stone-900 text-sm">
                            {res.customerName}
                          </span>
                          <span className="text-xs text-stone-500">
                            ({formatPhone(res.customerPhone)})
                          </span>
                        </div>

                        {/* Status Select & Actions */}
                        <div className="flex items-center gap-2">
                          <select
                            value={res.status}
                            onChange={(e) => actions.updateReservationStatus(res.id, e.target.value as ReservationStatus)}
                            className="text-xs font-bold rounded-xl border border-stone-300 py-1.5 px-3 bg-stone-50 focus:ring-2 focus:ring-[#2D6A4F] outline-none cursor-pointer"
                          >
                            <option value="Solicitação recebida">Solicitação recebida</option>
                            <option value="Aguardando pagamento">Aguardando pagamento</option>
                            <option value="Pagamento confirmado">Pagamento confirmado</option>
                            <option value="Reserva confirmada">Reserva confirmada (Consome vaga)</option>
                            <option value="Cancelada">Cancelada (Libera vaga)</option>
                            <option value="Concluída">Concluída</option>
                          </select>

                          <button
                            onClick={() => setEditingReservation(res)}
                            className="px-2.5 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                            title="Editar todos os dados da reserva"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </button>
                        </div>
                      </div>

                      {/* Info grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                        <div>
                          <span className="text-stone-400 block text-[10px] uppercase font-bold">Estabelecimento</span>
                          <strong className="text-stone-800">{res.establishmentName}</strong>
                          <span className="text-stone-500 block text-[11px]">{res.establishmentCity}</span>
                        </div>

                        <div>
                          <span className="text-stone-400 block text-[10px] uppercase font-bold">Data & Vagas</span>
                          <strong className="text-stone-800">{formatDateBR(res.date)}</strong>
                          <span className="text-emerald-800 block font-semibold">{res.totalGuests} pessoas</span>
                        </div>

                        <div>
                          <span className="text-stone-400 block text-[10px] uppercase font-bold">Valor & Pix</span>
                          <strong className="text-[#2D6A4F] font-serif text-sm block">
                            {formatCurrency(res.totalAmount)}
                          </strong>
                          <span className="text-stone-500 block text-[10px] truncate">
                            Pix: {res.pixKey} ({res.pixKeyType})
                          </span>
                        </div>

                        <div>
                          <span className="text-stone-400 block text-[10px] uppercase font-bold">Ações Rápidas</span>
                          <div className="flex items-center gap-1.5 mt-1">
                            <a
                              href={`https://wa.me/${res.customerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá ${res.customerName}! Aqui é da equipe VIVAÍ Reservas referente à sua solicitação #${res.id} para ${res.establishmentName} no dia ${formatDateBR(res.date)}. Status atual: *${res.status}*.`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
                              title="Conversar com o cliente no WhatsApp"
                            >
                              <Send className="w-3 h-3" />
                              <span>WhatsApp</span>
                            </a>

                            {res.status !== 'Reserva confirmada' && (
                              <button
                                onClick={() => actions.updateReservationStatus(res.id, 'Reserva confirmada')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                Confirmar Vaga
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Customer Notes */}
                      {res.notes && (
                        <div className="text-[11px] text-stone-600 bg-stone-50 p-2.5 rounded-xl border border-stone-100">
                          <strong>Observações do cliente:</strong> {res.notes}
                        </div>
                      )}
                      {res.adminNotes && (
                        <div className="text-[11px] text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                          <strong>Notas internas da administração:</strong> {res.adminNotes}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ESTABLISHMENTS CRUD */}
          {activeTab === 'establishments' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <input
                    type="text"
                    placeholder="Buscar estabelecimento..."
                    value={estSearch}
                    onChange={(e) => setEstSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none"
                  />
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>

                <button
                  onClick={() => {
                    setEditingEst({
                      id: `est-${Date.now()}`,
                      name: '',
                      category: categories[0]?.name || 'Cachoeiras',
                      city: '',
                      state: 'MT',
                      address: '',
                      description: '',
                      coverImage: 'https://images.unsplash.com/photo-1546548970-71785318a17b?auto=format&fit=crop&w=1200&q=80',
                      images: ['https://images.unsplash.com/photo-1546548970-71785318a17b?auto=format&fit=crop&w=1200&q=80'],
                      priceType: 'per_person',
                      priceFull: 50,
                      priceHalf: 25,
                      halfPriceDescription: 'Crianças de 6 a 12 anos e estudantes.',
                      maxCapacity: 50,
                      structure: ['Estacionamento', 'Banheiros', 'Duchas', 'Wi-Fi'],
                      rules: ['Proibido som automotivo', 'Recolha seu lixo'],
                      importantInfo: 'Recomendamos levar protetor solar e repelente.',
                      openingHours: '08:00 às 18:00',
                      cancellationPolicy: 'Cancelamento gratuito até 24h antes da data marcada.',
                      whatsappNumber: '+55 66 99991-1334',
                      rating: 5.0,
                      reviewCount: 1,
                      active: true,
                      featured: false
                    });
                    setIsCreatingEst(true);
                  }}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#2D6A4F] hover:bg-[#22543d] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Estabelecimento</span>
                </button>
              </div>

              {/* Establishments Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredEstablishments.map((est) => (
                  <div
                    key={est.id}
                    className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-3"
                  >
                    <div className="flex gap-3">
                      <div className="relative w-24 h-24 shrink-0 rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
                        <img
                          src={est.coverImage}
                          alt={est.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1 right-1 bg-stone-900/80 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md backdrop-blur-xs flex items-center gap-1 shadow-xs">
                          <ImageIcon className="w-2.5 h-2.5" />
                          <span>{est.images?.length || 1}</span>
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2D6A4F]/10 text-[#2D6A4F]">
                            {est.category}
                          </span>
                          {est.featured && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D4A017]/20 text-[#D4A017] flex items-center gap-0.5">
                              <Star className="w-2.5 h-2.5 fill-[#D4A017]" />
                              Destaque
                            </span>
                          )}
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            est.active ? 'bg-emerald-100 text-emerald-900' : 'bg-stone-200 text-stone-600'
                          }`}>
                            {est.active ? 'Ativo no site' : 'Inativo'}
                          </span>
                        </div>
                        <h3 className="font-bold text-stone-900 text-sm truncate mt-1">
                          {est.name}
                        </h3>
                        <p className="text-xs text-stone-500">
                          {est.city}, {est.state} • Cap: {est.maxCapacity} pess.
                        </p>
                        <p className="text-xs font-bold text-[#2D6A4F] mt-1">
                          {est.priceType === 'per_person' 
                            ? `${formatCurrency(est.priceFull)} / pessoa` 
                            : `${formatCurrency(est.dailyPrice)} / diária`}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
                      <button
                        onClick={() => actions.toggleEstablishmentActive(est.id)}
                        className="text-stone-600 hover:text-stone-900 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        {est.active ? (
                          <ToggleRight className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <ToggleLeft className="w-5 h-5 text-stone-400" />
                        )}
                        <span>{est.active ? 'Ativo' : 'Inativo'}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingEst({ ...est });
                            setIsCreatingEst(false);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Editar Tudo</span>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Tem certeza que deseja excluir o estabelecimento "${est.name}"?`)) {
                              actions.deleteEstablishment(est.id);
                            }
                          }}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold cursor-pointer"
                          title="Excluir estabelecimento"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: CATEGORIES CRUD */}
          {activeTab === 'categories' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Gestão de Categorias e Ícones</span>
                  </h2>
                  <p className="text-xs text-stone-500">
                    Adicione novas categorias, edite nomes, escolha ícones visuais e defina a ordem de exibição no site.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setEditingCat({
                      id: `cat-${Date.now()}`,
                      name: '',
                      label: '',
                      iconName: 'Compass',
                      active: true,
                      order: categories.length + 1,
                      description: ''
                    });
                    setIsCreatingCat(true);
                  }}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#2D6A4F] hover:bg-[#22543d] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nova Categoria</span>
                </button>
              </div>

              {/* Categories Grid / Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCategories.map((cat, index) => {
                  const IconComp = getCategoryIcon(cat.iconName);
                  const estCount = getCategoryCount(cat.name);

                  return (
                    <div
                      key={cat.id}
                      className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col justify-between space-y-3 relative group"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-[#2D6A4F] flex items-center justify-center shadow-xs">
                              <IconComp className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="font-bold text-stone-900 text-sm">
                                {cat.name}
                              </h3>
                              <span className="text-[11px] text-stone-500 block">
                                Rótulo: {cat.label || cat.name} • Ícone: <code className="text-emerald-800 font-mono text-[10px]">{cat.iconName}</code>
                              </span>
                            </div>
                          </div>

                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            cat.active !== false ? 'bg-emerald-100 text-emerald-900' : 'bg-stone-200 text-stone-600'
                          }`}>
                            {cat.active !== false ? 'Ativa' : 'Inativa'}
                          </span>
                        </div>

                        {cat.description && (
                          <p className="text-xs text-stone-600 mt-2 line-clamp-2 bg-stone-50 p-2 rounded-xl border border-stone-100">
                            {cat.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
                        <span className="text-[11px] font-bold text-stone-500">
                          {estCount} {estCount === 1 ? 'local vinculado' : 'locais vinculados'}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => actions.toggleCategoryActive(cat.id)}
                            className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-600"
                            title={cat.active !== false ? 'Desativar categoria' : 'Ativar categoria'}
                          >
                            {cat.active !== false ? (
                              <ToggleRight className="w-5 h-5 text-emerald-600" />
                            ) : (
                              <ToggleLeft className="w-5 h-5 text-stone-400" />
                            )}
                          </button>

                          <button
                            onClick={() => {
                              setEditingCat({ ...cat });
                              setIsCreatingCat(false);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </button>

                          <button
                            onClick={() => {
                              if (estCount > 0) {
                                if (!confirm(`Aviso: Existem ${estCount} estabelecimentos cadastrados nesta categoria. Se você excluir, eles manterão o texto mas a categoria não aparecerá no topo. Deseja prosseguir com a exclusão?`)) {
                                  return;
                                }
                              } else {
                                if (!confirm(`Deseja excluir a categoria "${cat.name}"?`)) {
                                  return;
                                }
                              }
                              actions.deleteCategory(cat.id);
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold cursor-pointer"
                            title="Excluir categoria"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: CALENDAR & CAPACITY MANAGEMENT */}
          {activeTab === 'calendar' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    Controle de Vagas e Bloqueio de Datas
                  </h2>
                  <p className="text-xs text-stone-500">
                    Selecione um estabelecimento para gerenciar o calendário, bloquear datas ou ajustar capacidades.
                  </p>
                </div>

                {/* Establishment selector */}
                <select
                  value={selectedEstForCalendar}
                  onChange={(e) => setSelectedEstForCalendar(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-stone-300 text-xs font-bold text-stone-800 bg-stone-50 focus:ring-2 focus:ring-[#2D6A4F] outline-none"
                >
                  {establishments.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} ({e.city})
                    </option>
                  ))}
                </select>
              </div>

              {/* Month Navigation & Grid */}
              <div className="bg-white p-5 rounded-2xl border border-stone-200 space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCalendarMonthOffset((prev) => prev - 1)}
                      className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-bold text-stone-900 capitalize min-w-[140px] text-center">
                      {monthName}
                    </span>
                    <button
                      onClick={() => setCalendarMonthOffset((prev) => prev + 1)}
                      className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-xs text-stone-500">
                    Capacidade Padrão: <strong>{currentEst?.maxCapacity} pessoas</strong>
                  </div>
                </div>

                {/* Days of week */}
                <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-stone-400 uppercase">
                  <span>Dom</span>
                  <span>Seg</span>
                  <span>Ter</span>
                  <span>Qua</span>
                  <span>Qui</span>
                  <span>Sex</span>
                  <span>Sáb</span>
                </div>

                {/* Days Grid */}
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <div key={`empty-admin-${i}`} className="h-20 rounded-xl bg-stone-50/50" />
                  ))}

                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dateStr = `${targetCalDate.getFullYear()}-${String(targetCalDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const avail = getAvailability(currentEst?.id || '', dateStr);
                    const remaining = Math.max(0, avail.totalCapacity - avail.bookedCapacity);

                    return (
                      <div
                        key={dateStr}
                        className={`h-22 rounded-xl p-1.5 border flex flex-col justify-between text-xs transition-all ${
                          avail.isBlocked
                            ? 'bg-rose-50 border-rose-200 text-rose-900'
                            : remaining <= 0
                            ? 'bg-amber-50 border-amber-200 text-amber-900'
                            : 'bg-white border-stone-200 hover:border-emerald-500'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold">{day}</span>
                          <span className="text-[10px] font-semibold text-stone-500">
                            {avail.bookedCapacity}/{avail.totalCapacity}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] block truncate">
                            {avail.isBlocked ? '🚫 Bloqueada' : remaining <= 0 ? '⚠️ LOTADA' : `✅ ${remaining} vagas`}
                          </span>

                          <button
                            onClick={() => actions.setDayAvailability(currentEst.id, dateStr, {
                              isBlocked: !avail.isBlocked
                            })}
                            className={`w-full py-0.5 rounded text-[9px] font-bold transition-colors cursor-pointer ${
                              avail.isBlocked
                                ? 'bg-rose-600 text-white hover:bg-rose-700'
                                : 'bg-stone-100 hover:bg-rose-100 text-stone-700 hover:text-rose-700'
                            }`}
                          >
                            {avail.isBlocked ? 'Desbloquear' : 'Bloquear'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SETTINGS & RESET */}
          {activeTab === 'settings' && (
            <div className="space-y-4 max-w-2xl">
              <div className="bg-white p-5 rounded-2xl border border-stone-200 space-y-4">
                <h3 className="text-sm font-bold text-stone-900">
                  Configurações do Sistema VIVAÍ Reservas
                </h3>
                <p className="text-xs text-stone-600">
                  WhatsApp Oficial VIVAÍ: <strong>{VIVAI_WHATSAPP_NUMBER}</strong>
                </p>
                <div className="text-xs text-stone-500 space-y-1">
                  <p>• Integração com banco em nuvem ativa em tempo real.</p>
                  <p>• Categorias e Estabelecimentos são sincronizados instantaneamente com o portal do usuário.</p>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                  <div>
                    <strong className="text-xs text-stone-900 block">Restaurar Dados de Demonstração (Seed)</strong>
                    <span className="text-[11px] text-stone-500">Recarrega o catálogo original de categorias, cachoeiras, cabanas e reservas.</span>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm('Deseja restaurar todos os dados para o padrão de demonstração?')) {
                        actions.resetDefaults();
                        alert('Dados restaurados com sucesso!');
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold cursor-pointer"
                  >
                    Restaurar Padrão
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>

        {/* ---------------------------------------------------- */}
        {/* MODAL 1: CATEGORY EDIT / CREATE MODAL */}
        {/* ---------------------------------------------------- */}
        {editingCat && (
          <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
            <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-stone-300 space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#2D6A4F]" />
                  <span>{isCreatingCat ? 'Nova Categoria' : `Editar Categoria: ${editingCat.name}`}</span>
                </h3>
                <button
                  onClick={() => setEditingCat(null)}
                  className="text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Nome da Categoria (Identificador)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Pousadas, Balneários, Glamping"
                    value={editingCat.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditingCat({ 
                        ...editingCat, 
                        name: val,
                        label: editingCat.label || val 
                      });
                    }}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Rótulo de Exibição no Menu
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Pousadas"
                    value={editingCat.label || ''}
                    onChange={(e) => setEditingCat({ ...editingCat, label: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none"
                  />
                </div>

                {/* Visual Icon Chooser Trigger */}
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Ícone da Categoria
                  </label>
                  <div className="flex items-center gap-3 p-3 bg-stone-50 border border-stone-200 rounded-2xl">
                    <div className="w-12 h-12 rounded-xl bg-white border border-stone-200 shadow-xs flex items-center justify-center text-[#2D6A4F] shrink-0">
                      {React.createElement(getCategoryIcon(editingCat.iconName), { className: 'w-6 h-6' })}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="font-bold text-stone-900 block text-xs truncate">
                        {editingCat.iconName}
                      </span>
                      <span className="text-[11px] text-stone-500">
                        Clique no botão ao lado para escolher outro ícone
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsIconPickerOpen(true)}
                      className="px-3 py-2 rounded-xl bg-[#2D6A4F] text-white font-bold text-xs hover:bg-[#22543d] transition-all shadow-xs cursor-pointer shrink-0"
                    >
                      Alterar Ícone
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Descrição da Categoria (Opcional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Ex: Pousadas rurais aconchegantes com café da manhã e contato com a natureza."
                    value={editingCat.description || ''}
                    onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">
                      Ordem de Exibição
                    </label>
                    <input
                      type="number"
                      value={editingCat.order || 1}
                      onChange={(e) => setEditingCat({ ...editingCat, order: parseInt(e.target.value) || 1 })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-5">
                    <input
                      id="cat-active-checkbox"
                      type="checkbox"
                      checked={editingCat.active !== false}
                      onChange={(e) => setEditingCat({ ...editingCat, active: e.target.checked })}
                      className="w-4 h-4 text-[#2D6A4F] rounded border-stone-300 focus:ring-[#2D6A4F]"
                    />
                    <label htmlFor="cat-active-checkbox" className="font-bold text-stone-700 cursor-pointer">
                      Ativa no Site
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="px-4 py-2 border border-stone-300 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!editingCat.name.trim()) {
                      alert('Por favor, preencha o nome da categoria.');
                      return;
                    }
                    await actions.saveCategory(editingCat);
                    setEditingCat(null);
                  }}
                  className="px-5 py-2 bg-[#2D6A4F] hover:bg-[#22543d] text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Salvar Categoria
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* MODAL 2: ICON PICKER MODAL */}
        {/* ---------------------------------------------------- */}
        {isIconPickerOpen && editingCat && (
          <div className="fixed inset-0 bg-stone-950/85 backdrop-blur-xs flex items-center justify-center p-4 z-60 animate-in fade-in">
            <div className="bg-white w-full max-w-2xl rounded-3xl p-6 shadow-2xl border border-stone-300 space-y-4 max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3 shrink-0">
                <div>
                  <h3 className="text-base font-bold text-stone-900">
                    Escolha um Ícone para a Categoria
                  </h3>
                  <p className="text-xs text-stone-500">
                    Selecione o ícone que melhor representa esta categoria no topo do site.
                  </p>
                </div>
                <button
                  onClick={() => setIsIconPickerOpen(false)}
                  className="text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search & Category Pills */}
              <div className="space-y-2 shrink-0">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Buscar ícone por nome..."
                    value={iconPickerSearch}
                    onChange={(e) => setIconPickerSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none"
                  />
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {[
                    { id: 'all', label: 'Todos os Ícones' },
                    { id: 'nature', label: 'Natureza & Água' },
                    { id: 'places', label: 'Hospedagens & Estruturas' },
                    { id: 'activities', label: 'Aventuras & Lazer' },
                    { id: 'amenities', label: 'Eventos & Lazer' },
                    { id: 'general', label: 'Destaques & Geral' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setIconPickerFilter(f.id)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                        iconPickerFilter === f.id
                          ? 'bg-[#2D6A4F] text-white shadow-xs'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Icons Grid */}
              <div className="flex-1 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 p-1">
                {filteredIcons.map((item) => {
                  const Icon = item.icon;
                  const isSelected = editingCat.iconName === item.name;

                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => {
                        setEditingCat({ ...editingCat, iconName: item.name });
                        setIsIconPickerOpen(false);
                      }}
                      className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50 border-[#2D6A4F] ring-2 ring-[#2D6A4F]/20 text-[#2D6A4F]'
                          : 'bg-stone-50 border-stone-200 hover:bg-stone-100 text-stone-700'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-[#2D6A4F] text-white' : 'bg-white text-stone-700 shadow-2xs'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <strong className="block text-xs truncate leading-tight">{item.label}</strong>
                        <span className="text-[10px] text-stone-400 font-mono block truncate">{item.name}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-stone-100 flex justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setIsIconPickerOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* MODAL 3: ESTABLISHMENT FULL EDITOR MODAL */}
        {/* ---------------------------------------------------- */}
        {editingEst && (
          <div className="fixed inset-0 bg-stone-950/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 z-50 animate-in fade-in">
            <div className="bg-white w-full max-w-4xl rounded-3xl p-6 shadow-2xl border border-stone-300 max-h-[92vh] overflow-y-auto space-y-6">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3 sticky top-0 bg-white z-10">
                <div>
                  <h3 className="text-lg font-bold text-stone-900">
                    {isCreatingEst ? 'Novo Estabelecimento' : `Editar: ${editingEst.name}`}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Preencha todos os dados com total flexibilidade (preços, fotos, comodidades, pix e regras).
                  </p>
                </div>
                <button
                  onClick={() => setEditingEst(null)}
                  className="text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Grid */}
              <div className="space-y-6 text-xs">
                
                {/* 1. Informações Básicas */}
                <div className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                  <h4 className="font-extrabold text-stone-900 text-sm flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[#2D6A4F]" />
                    <span>1. Informações Principais</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-700 mb-1">Nome do Estabelecimento</label>
                      <input
                        type="text"
                        required
                        value={editingEst.name}
                        onChange={(e) => setEditingEst({ ...editingEst, name: e.target.value })}
                        placeholder="Ex: Cachoeira da Prata"
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Categoria</label>
                      <select
                        value={editingEst.category}
                        onChange={(e) => setEditingEst({ ...editingEst, category: e.target.value })}
                        className="w-full px-3 py-2 border rounded-xl bg-white cursor-pointer"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Cidade</label>
                      <input
                        type="text"
                        value={editingEst.city}
                        onChange={(e) => setEditingEst({ ...editingEst, city: e.target.value })}
                        placeholder="Chapada dos Guimarães"
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Estado (UF)</label>
                      <input
                        type="text"
                        value={editingEst.state}
                        onChange={(e) => setEditingEst({ ...editingEst, state: e.target.value })}
                        placeholder="MT"
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">WhatsApp de Atendimento</label>
                      <input
                        type="text"
                        value={editingEst.whatsappNumber}
                        onChange={(e) => setEditingEst({ ...editingEst, whatsappNumber: e.target.value })}
                        placeholder="+55 66 99991-1334"
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block font-bold text-stone-700 mb-1">Endereço Completo / Referência</label>
                      <input
                        type="text"
                        value={editingEst.address}
                        onChange={(e) => setEditingEst({ ...editingEst, address: e.target.value })}
                        placeholder="Rodovia MT-251, Km 42 - Zona Rural"
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block font-bold text-stone-700 mb-1">Descrição Completa</label>
                      <textarea
                        rows={3}
                        value={editingEst.description}
                        onChange={(e) => setEditingEst({ ...editingEst, description: e.target.value })}
                        placeholder="Descreva a beleza do local, atrações principais e ambiente..."
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Fotos & Galeria de Imagens */}
                <EstablishmentPhotoManager
                  coverImage={editingEst.coverImage || ''}
                  images={editingEst.images || []}
                  onChange={(newCover, newImages) => {
                    setEditingEst({
                      ...editingEst,
                      coverImage: newCover,
                      images: newImages,
                    });
                  }}
                />

                {/* 3. Preços e Capacidade */}
                <div className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                  <h4 className="font-extrabold text-stone-900 text-sm flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-[#2D6A4F]" />
                    <span>3. Modelo de Preço e Capacidade</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Tipo de Cobrança</label>
                      <select
                        value={editingEst.priceType}
                        onChange={(e) => setEditingEst({ ...editingEst, priceType: e.target.value as PriceType })}
                        className="w-full px-3 py-2 border rounded-xl bg-white cursor-pointer"
                      >
                        <option value="per_person">Por Pessoa (Inteira / Meia)</option>
                        <option value="full_day">Diária Completa do Espaço</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Capacidade Máxima de Pessoas</label>
                      <input
                        type="number"
                        value={editingEst.maxCapacity}
                        onChange={(e) => setEditingEst({ ...editingEst, maxCapacity: parseInt(e.target.value) || 1 })}
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    {editingEst.priceType === 'per_person' ? (
                      <>
                        <div>
                          <label className="block font-bold text-stone-700 mb-1">Preço Entrada Inteira (R$)</label>
                          <input
                            type="number"
                            value={editingEst.priceFull || 0}
                            onChange={(e) => setEditingEst({ ...editingEst, priceFull: parseFloat(e.target.value) || 0 })}
                            className="w-full px-3 py-2 border rounded-xl bg-white"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-stone-700 mb-1">Preço Meia Entrada (R$)</label>
                          <input
                            type="number"
                            value={editingEst.priceHalf || 0}
                            onChange={(e) => setEditingEst({ ...editingEst, priceHalf: parseFloat(e.target.value) || 0 })}
                            className="w-full px-3 py-2 border rounded-xl bg-white"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block font-bold text-stone-700 mb-1">Regra de Meia Entrada</label>
                          <input
                            type="text"
                            value={editingEst.halfPriceDescription || ''}
                            onChange={(e) => setEditingEst({ ...editingEst, halfPriceDescription: e.target.value })}
                            placeholder="Crianças de 6 a 12 anos e estudantes..."
                            className="w-full px-3 py-2 border rounded-xl bg-white"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="block font-bold text-stone-700 mb-1">Valor da Diária Base (R$)</label>
                          <input
                            type="number"
                            value={editingEst.dailyPrice || 0}
                            onChange={(e) => setEditingEst({ ...editingEst, dailyPrice: parseFloat(e.target.value) || 0 })}
                            className="w-full px-3 py-2 border rounded-xl bg-white"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-stone-700 mb-1">Hóspedes Inclusos na Diária</label>
                          <input
                            type="number"
                            value={editingEst.includedGuests || 1}
                            onChange={(e) => setEditingEst({ ...editingEst, includedGuests: parseInt(e.target.value) || 1 })}
                            className="w-full px-3 py-2 border rounded-xl bg-white"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-stone-700 mb-1">Preço Pessoa Excedente (R$)</label>
                          <input
                            type="number"
                            value={editingEst.extraPersonPrice || 0}
                            onChange={(e) => setEditingEst({ ...editingEst, extraPersonPrice: parseFloat(e.target.value) || 0 })}
                            className="w-full px-3 py-2 border rounded-xl bg-white"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* 4. Estrutura e Regras */}
                <div className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                  <h4 className="font-extrabold text-stone-900 text-sm flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#2D6A4F]" />
                    <span>4. Estrutura, Comodidades e Regras</span>
                  </h4>

                  {/* Structure Tags */}
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Itens de Estrutura & Comodidades</label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="Ex: Piscina de Borda Infinita, Wi-Fi Fibra..."
                        value={newStructureTag}
                        onChange={(e) => setNewStructureTag(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newStructureTag.trim()) {
                              setEditingEst({
                                ...editingEst,
                                structure: [...(editingEst.structure || []), newStructureTag.trim()]
                              });
                              setNewStructureTag('');
                            }
                          }
                        }}
                        className="flex-1 px-3 py-2 border rounded-xl bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newStructureTag.trim()) {
                            setEditingEst({
                              ...editingEst,
                              structure: [...(editingEst.structure || []), newStructureTag.trim()]
                            });
                            setNewStructureTag('');
                          }
                        }}
                        className="px-3 py-2 bg-[#2D6A4F] text-white font-bold rounded-xl"
                      >
                        Adicionar Item
                      </button>
                    </div>

                    {/* Quick suggestion badges */}
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {STRUCTURE_SUGGESTIONS.map((sug) => {
                        const alreadyAdded = (editingEst.structure || []).includes(sug);
                        if (alreadyAdded) return null;
                        return (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => {
                              setEditingEst({
                                ...editingEst,
                                structure: [...(editingEst.structure || []), sug]
                              });
                            }}
                            className="text-[10px] px-2 py-0.5 rounded-lg bg-white border border-stone-300 hover:bg-emerald-50 text-stone-600 hover:text-[#2D6A4F]"
                          >
                            + {sug}
                          </button>
                        );
                      })}
                    </div>

                    {/* Current Structure Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {(editingEst.structure || []).map((item, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-semibold flex items-center gap-1.5"
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEst({
                                ...editingEst,
                                structure: (editingEst.structure || []).filter((_, i) => i !== idx)
                              });
                            }}
                            className="hover:text-rose-700"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Rules Tags */}
                  <div className="pt-3 border-t border-stone-200">
                    <label className="block font-bold text-stone-700 mb-1">Regras e Normas do Local</label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="Ex: Proibido garrafas de vidro..."
                        value={newRuleTag}
                        onChange={(e) => setNewRuleTag(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newRuleTag.trim()) {
                              setEditingEst({
                                ...editingEst,
                                rules: [...(editingEst.rules || []), newRuleTag.trim()]
                              });
                              setNewRuleTag('');
                            }
                          }
                        }}
                        className="flex-1 px-3 py-2 border rounded-xl bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newRuleTag.trim()) {
                            setEditingEst({
                              ...editingEst,
                              rules: [...(editingEst.rules || []), newRuleTag.trim()]
                            });
                            setNewRuleTag('');
                          }
                        }}
                        className="px-3 py-2 bg-[#2D6A4F] text-white font-bold rounded-xl"
                      >
                        Adicionar Regra
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {RULES_SUGGESTIONS.map((sug) => {
                        const alreadyAdded = (editingEst.rules || []).includes(sug);
                        if (alreadyAdded) return null;
                        return (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => {
                              setEditingEst({
                                ...editingEst,
                                rules: [...(editingEst.rules || []), sug]
                              });
                            }}
                            className="text-[10px] px-2 py-0.5 rounded-lg bg-white border border-stone-300 hover:bg-emerald-50 text-stone-600 hover:text-[#2D6A4F]"
                          >
                            + {sug}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-1">
                      {(editingEst.rules || []).map((rule, idx) => (
                        <div
                          key={idx}
                          className="px-3 py-1.5 rounded-lg bg-stone-100 text-stone-800 flex items-center justify-between gap-2"
                        >
                          <span>• {rule}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEst({
                                ...editingEst,
                                rules: (editingEst.rules || []).filter((_, i) => i !== idx)
                              });
                            }}
                            className="text-stone-400 hover:text-rose-700"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 5. Horários, Cancelamento e Pix */}
                <div className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                  <h4 className="font-extrabold text-stone-900 text-sm flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#2D6A4F]" />
                    <span>5. Horários, Políticas e Chave Pix</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Horário de Funcionamento</label>
                      <input
                        type="text"
                        value={editingEst.openingHours}
                        onChange={(e) => setEditingEst({ ...editingEst, openingHours: e.target.value })}
                        placeholder="08:00 às 18:00"
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Política de Cancelamento</label>
                      <input
                        type="text"
                        value={editingEst.cancellationPolicy}
                        onChange={(e) => setEditingEst({ ...editingEst, cancellationPolicy: e.target.value })}
                        placeholder="Cancelamento gratuito até 24h antes"
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-700 mb-1">Informações Importantes / Avisos</label>
                      <textarea
                        rows={2}
                        value={editingEst.importantInfo}
                        onChange={(e) => setEditingEst({ ...editingEst, importantInfo: e.target.value })}
                        placeholder="Ex: Não aceitamos som automotivo. Leve dinheiro em espécie caso a internet oscile..."
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Chave Pix do Local (Opcional)</label>
                      <input
                        type="text"
                        value={editingEst.pixKey || ''}
                        onChange={(e) => setEditingEst({ ...editingEst, pixKey: e.target.value })}
                        placeholder="Chave Pix para pagamentos"
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Tipo da Chave Pix</label>
                      <select
                        value={editingEst.pixKeyType || 'telefone'}
                        onChange={(e) => setEditingEst({ ...editingEst, pixKeyType: e.target.value as PixKeyType })}
                        className="w-full px-3 py-2 border rounded-xl bg-white cursor-pointer"
                      >
                        <option value="telefone">Telefone</option>
                        <option value="cpf">CPF / CNPJ</option>
                        <option value="email">E-mail</option>
                        <option value="aleatoria">Chave Aleatória</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-stone-700 mb-1">Nome do Titular do Pix</label>
                      <input
                        type="text"
                        value={editingEst.pixName || ''}
                        onChange={(e) => setEditingEst({ ...editingEst, pixName: e.target.value })}
                        placeholder="Nome da Empresa ou Titular da Conta Pix"
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* 6. Avaliação e Status */}
                <div className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                  <h4 className="font-extrabold text-stone-900 text-sm flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-[#D4A017]" />
                    <span>6. Visibilidade e Avaliações</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Nota de Avaliação</label>
                      <input
                        type="number"
                        step="0.01"
                        max="5.0"
                        min="1.0"
                        value={editingEst.rating}
                        onChange={(e) => setEditingEst({ ...editingEst, rating: parseFloat(e.target.value) || 5.0 })}
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 mb-1">Número de Avaliações</label>
                      <input
                        type="number"
                        value={editingEst.reviewCount}
                        onChange={(e) => setEditingEst({ ...editingEst, reviewCount: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-4">
                      <input
                        id="est-featured-toggle"
                        type="checkbox"
                        checked={!!editingEst.featured}
                        onChange={(e) => setEditingEst({ ...editingEst, featured: e.target.checked })}
                        className="w-4 h-4 text-[#D4A017] rounded border-stone-300 focus:ring-[#D4A017]"
                      />
                      <label htmlFor="est-featured-toggle" className="font-bold text-stone-700 cursor-pointer">
                        ⭐ Destaque na Home
                      </label>
                    </div>

                    <div className="flex items-center gap-2 pt-4">
                      <input
                        id="est-active-toggle"
                        type="checkbox"
                        checked={editingEst.active !== false}
                        onChange={(e) => setEditingEst({ ...editingEst, active: e.target.checked })}
                        className="w-4 h-4 text-[#2D6A4F] rounded border-stone-300 focus:ring-[#2D6A4F]"
                      />
                      <label htmlFor="est-active-toggle" className="font-bold text-stone-700 cursor-pointer">
                        ✅ Ativo e Visível no Site
                      </label>
                    </div>
                  </div>
                </div>

              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100 sticky bottom-0 bg-white z-10">
                <button
                  type="button"
                  onClick={() => setEditingEst(null)}
                  className="px-4 py-2 border rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!editingEst.name.trim()) {
                      alert('Por favor, informe o nome do estabelecimento.');
                      return;
                    }
                    await actions.saveEstablishment(editingEst);
                    setEditingEst(null);
                  }}
                  className="px-6 py-2.5 bg-[#2D6A4F] hover:bg-[#22543d] text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
                >
                  Salvar Estabelecimento
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* MODAL 4: RESERVATION FULL EDITOR MODAL */}
        {/* ---------------------------------------------------- */}
        {editingReservation && (
          <div className="fixed inset-0 bg-stone-950/85 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
            <div className="bg-white w-full max-w-xl rounded-3xl p-6 shadow-2xl border border-stone-300 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-stone-900">
                    Editar Reserva #{editingReservation.id}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {editingReservation.establishmentName}
                  </p>
                </div>
                <button
                  onClick={() => setEditingReservation(null)}
                  className="text-stone-400 hover:text-stone-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Nome do Cliente</label>
                    <input
                      type="text"
                      value={editingReservation.customerName}
                      onChange={(e) => setEditingReservation({ ...editingReservation, customerName: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">WhatsApp do Cliente</label>
                    <input
                      type="text"
                      value={editingReservation.customerPhone}
                      onChange={(e) => setEditingReservation({ ...editingReservation, customerPhone: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Data da Reserva (AAAA-MM-DD)</label>
                    <input
                      type="date"
                      value={editingReservation.date}
                      onChange={(e) => setEditingReservation({ ...editingReservation, date: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Total de Pessoas / Vagas</label>
                    <input
                      type="number"
                      value={editingReservation.totalGuests}
                      onChange={(e) => setEditingReservation({ ...editingReservation, totalGuests: parseInt(e.target.value) || 1 })}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Valor Total (R$)</label>
                    <input
                      type="number"
                      value={editingReservation.totalAmount}
                      onChange={(e) => setEditingReservation({ ...editingReservation, totalAmount: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Status da Reserva</label>
                    <select
                      value={editingReservation.status}
                      onChange={(e) => setEditingReservation({ ...editingReservation, status: e.target.value as ReservationStatus })}
                      className="w-full px-3 py-2 border rounded-xl bg-white cursor-pointer"
                    >
                      <option value="Solicitação recebida">Solicitação recebida</option>
                      <option value="Aguardando pagamento">Aguardando pagamento</option>
                      <option value="Pagamento confirmado">Pagamento confirmado</option>
                      <option value="Reserva confirmada">Reserva confirmada</option>
                      <option value="Cancelada">Cancelada</option>
                      <option value="Concluída">Concluída</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Observações do Cliente</label>
                  <textarea
                    rows={2}
                    value={editingReservation.notes || ''}
                    onChange={(e) => setEditingReservation({ ...editingReservation, notes: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Notas Internas do Administrador</label>
                  <textarea
                    rows={2}
                    placeholder="Anotações sobre comprovante, horário combinado ou detalhes..."
                    value={editingReservation.adminNotes || ''}
                    onChange={(e) => setEditingReservation({ ...editingReservation, adminNotes: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl bg-amber-50/50"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Deseja realmente excluir permanentemente a reserva #${editingReservation.id}?`)) {
                      await actions.deleteReservation(editingReservation.id);
                      setEditingReservation(null);
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                >
                  Excluir Reserva
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingReservation(null)}
                    className="px-4 py-2 border rounded-xl text-xs font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await actions.updateReservationFull(editingReservation);
                      setEditingReservation(null);
                    }}
                    className="px-5 py-2 bg-[#2D6A4F] hover:bg-[#22543d] text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Salvar Alterações
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
