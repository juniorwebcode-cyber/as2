import React, { useState, useMemo } from 'react';
import { Establishment, PixKeyType, Reservation, ReservationBreakdown } from '../types';
import { useVivaStore } from '../lib/store';
import { 
  formatCurrency, 
  formatDateBR, 
  generateReservationCode, 
  buildReservationWhatsAppText, 
  buildWhatsAppLink,
  VIVAI_WHATSAPP_NUMBER,
  VIVAI_WHATSAPP_DISPLAY
} from '../lib/utils';
import { 
  X, 
  Sparkles, 
  Calendar, 
  User, 
  Phone, 
  CreditCard, 
  AlertTriangle, 
  CheckCircle, 
  Send, 
  ExternalLink,
  Info
} from 'lucide-react';

interface ReservationModalProps {
  establishment: Establishment | null;
  initialDate?: string;
  onClose: () => void;
  onSuccess: (reservation: Reservation) => void;
}

export const ReservationModal: React.FC<ReservationModalProps> = ({
  establishment,
  initialDate = '',
  onClose,
  onSuccess,
}) => {
  const { actions, getAvailability } = useVivaStore();

  // Form states
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [date, setDate] = useState(initialDate || new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  
  // Per Person breakdown
  const [fullTickets, setFullTickets] = useState(1);
  const [halfTickets, setHalfTickets] = useState(0);

  // Full day extra guests
  const [fullDayGuests, setFullDayGuests] = useState(establishment?.includedGuests || 2);

  // Pix details
  const [pixKey, setPixKey] = useState('');
  const [pixKeyType, setPixKeyType] = useState<PixKeyType>('cpf');
  const [pixName, setPixName] = useState('');
  const [notes, setNotes] = useState('');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdReservation, setCreatedReservation] = useState<Reservation | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!establishment) return null;

  // Real-time capacity check for the chosen date
  const availability = getAvailability(establishment.id, date);
  const totalGuests = establishment.priceType === 'per_person' 
    ? (fullTickets + halfTickets) 
    : fullDayGuests;

  const remainingSpots = Math.max(0, availability.totalCapacity - availability.bookedCapacity);
  const isDateBlocked = availability.isBlocked;
  const isCapacityExceeded = totalGuests > remainingSpots;

  // Pricing calculations
  const breakdown: ReservationBreakdown = useMemo(() => {
    if (establishment.priceType === 'per_person') {
      const fullPrice = establishment.priceFull || 0;
      const halfPrice = establishment.priceHalf !== undefined ? establishment.priceHalf : (fullPrice / 2);
      const fullTicketsTotal = fullTickets * fullPrice;
      const halfTicketsTotal = halfTickets * halfPrice;
      const grandTotal = fullTicketsTotal + halfTicketsTotal;

      return {
        priceType: 'per_person',
        fullTickets,
        fullPriceUnit: fullPrice,
        fullTicketsTotal,
        halfTickets,
        halfPriceUnit: halfPrice,
        halfTicketsTotal,
        grandTotal
      };
    } else {
      const baseDaily = establishment.dailyPrice || 0;
      const included = establishment.includedGuests || 1;
      const extraUnitPrice = establishment.extraPersonPrice || 0;
      const extraGuestsCount = Math.max(0, fullDayGuests - included);
      const extraGuestsTotal = extraGuestsCount * extraUnitPrice;
      const grandTotal = baseDaily + extraGuestsTotal;

      return {
        priceType: 'full_day',
        fullTickets: fullDayGuests,
        fullPriceUnit: 0,
        fullTicketsTotal: 0,
        halfTickets: 0,
        halfPriceUnit: 0,
        halfTicketsTotal: 0,
        baseDailyTotal: baseDaily,
        extraGuestsCount,
        extraGuestUnitPrice: extraUnitPrice,
        extraGuestsTotal,
        grandTotal
      };
    }
  }, [establishment, fullTickets, halfTickets, fullDayGuests]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim()) {
      setErrorMsg('Por favor, informe seu nome completo.');
      return;
    }
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Por favor, informe um WhatsApp válido com DDD.');
      return;
    }
    if (!date) {
      setErrorMsg('Por favor, selecione a data pretendida.');
      return;
    }
    if (totalGuests < 1) {
      setErrorMsg('A quantidade de pessoas deve ser pelo menos 1.');
      return;
    }
    if (isDateBlocked) {
      setErrorMsg('Esta data está temporariamente bloqueada para novas reservas.');
      return;
    }
    if (isCapacityExceeded) {
      setErrorMsg(`A data escolhida possui apenas ${remainingSpots} vagas disponíveis.`);
      return;
    }
    if (!pixKey.trim()) {
      setErrorMsg('Por favor, informe a Chave Pix para eventual devolução.');
      return;
    }
    if (!pixName.trim()) {
      setErrorMsg('Por favor, informe o Nome do Titular da chave Pix.');
      return;
    }

    setIsSubmitting(true);

    try {
      const reservationId = generateReservationCode();
      const newReservation: Reservation = {
        id: reservationId,
        establishmentId: establishment.id,
        establishmentName: establishment.name,
        establishmentCity: establishment.city,
        establishmentState: establishment.state,
        establishmentCover: establishment.coverImage,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        date,
        totalGuests,
        fullTickets: establishment.priceType === 'per_person' ? fullTickets : fullDayGuests,
        halfTickets: establishment.priceType === 'per_person' ? halfTickets : 0,
        priceType: establishment.priceType,
        breakdown,
        totalAmount: breakdown.grandTotal,
        pixKey: pixKey.trim(),
        pixKeyType,
        pixName: pixName.trim(),
        notes: notes.trim(),
        status: 'Solicitação recebida',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await actions.createReservation(newReservation);
      setCreatedReservation(newReservation);
      onSuccess(newReservation);

      // Generate WhatsApp Text and trigger redirection
      const whatsappText = buildReservationWhatsAppText({
        id: newReservation.id,
        customerName: newReservation.customerName,
        customerPhone: newReservation.customerPhone,
        establishmentName: newReservation.establishmentName,
        date: newReservation.date,
        totalGuests: newReservation.totalGuests,
        fullTickets: newReservation.fullTickets,
        halfTickets: newReservation.halfTickets,
        totalAmount: newReservation.totalAmount,
        pixKey: newReservation.pixKey,
        pixKeyType: newReservation.pixKeyType,
        pixName: newReservation.pixName,
        notes: newReservation.notes,
        breakdown: newReservation.breakdown
      });

      const waUrl = buildWhatsAppLink(whatsappText, VIVAI_WHATSAPP_NUMBER);
      
      // Open WhatsApp in new window
      window.open(waUrl, '_blank');
    } catch (err) {
      console.error(err);
      setErrorMsg('Ocorreu um erro ao registrar sua solicitação. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS SCREEN
  if (createdReservation) {
    const waText = buildReservationWhatsAppText({
      id: createdReservation.id,
      customerName: createdReservation.customerName,
      customerPhone: createdReservation.customerPhone,
      establishmentName: createdReservation.establishmentName,
      date: createdReservation.date,
      totalGuests: createdReservation.totalGuests,
      fullTickets: createdReservation.fullTickets,
      halfTickets: createdReservation.halfTickets,
      totalAmount: createdReservation.totalAmount,
      pixKey: createdReservation.pixKey,
      pixKeyType: createdReservation.pixKeyType,
      pixName: createdReservation.pixName,
      notes: createdReservation.notes,
      breakdown: createdReservation.breakdown
    });
    const waUrl = buildWhatsAppLink(waText, VIVAI_WHATSAPP_NUMBER);

    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
        <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-emerald-300 p-6 text-center space-y-5 animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#2D6A4F] flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#D4A017]/20 text-[#8c6703] uppercase tracking-wider">
              Solicitação #{createdReservation.id}
            </span>
            <h2 className="text-2xl font-bold text-stone-900 font-serif pt-2">
              Solicitação Enviada com Sucesso!
            </h2>
            <p className="text-xs text-stone-600">
              Sua solicitação para <strong>{createdReservation.establishmentName}</strong> no dia{' '}
              <strong>{formatDateBR(createdReservation.date)}</strong> foi registrada em nosso sistema.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-left space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-stone-500">Cliente:</span>
              <span className="font-bold text-stone-900">{createdReservation.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">WhatsApp:</span>
              <span className="font-bold text-stone-900">{createdReservation.customerPhone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Total de pessoas:</span>
              <span className="font-bold text-stone-900">{createdReservation.totalGuests}</span>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-1.5">
              <span className="text-stone-600 font-bold">Valor Total:</span>
              <span className="font-extrabold text-[#2D6A4F] text-sm">
                {formatCurrency(createdReservation.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Status atual:</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                {createdReservation.status}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-4 rounded-2xl bg-[#2D6A4F] hover:bg-[#22543d] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 ring-2 ring-[#D4A017]/40"
            >
              <Send className="w-4 h-4 text-[#F4C430]" />
              <span>ABRIR CONVERSA NO WHATSAPP DA VIVAÍ</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>

            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-bold transition-colors"
            >
              Concluir e Voltar ao Início
            </button>
          </div>

          <p className="text-[10px] text-stone-400">
            Você pode consultar o andamento a qualquer momento em <strong>Minhas Reservas</strong> informando seu WhatsApp.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      <div 
        id="reservation-modal-container"
        className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-stone-200 flex flex-col max-h-[94vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200 bg-gradient-to-r from-emerald-900 to-[#2D6A4F] text-white flex items-center justify-between sticky top-0 z-10">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-[#F4C430] uppercase">
              Formulário de Solicitação
            </span>
            <h2 className="text-lg sm:text-xl font-bold font-serif leading-tight">
              {establishment.name}
            </h2>
          </div>

          <button
            id="close-reservation-form-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors shrink-0"
            aria-label="Fechar formulário"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-4 sm:p-6 space-y-5">
          
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Customer Info */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-stone-100 pb-1.5">
              <User className="w-3.5 h-3.5 text-[#2D6A4F]" />
              1. Dados do Responsável
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Nome Completo <span className="text-red-500">*</span>
                </label>
                <input
                  id="input-customer-name"
                  type="text"
                  required
                  placeholder="Ex: João da Silva"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  WhatsApp com DDD <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="input-customer-phone"
                    type="tel"
                    required
                    placeholder="(66) 99999-9999"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 pl-8 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] focus:border-transparent outline-none"
                  />
                  <Phone className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Date & Capacity */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-stone-100 pb-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0077B6]" />
              2. Data Pretendida e Vagas
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Data da Visita / Entrada <span className="text-red-500">*</span>
                </label>
                <input
                  id="input-reservation-date"
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] focus:border-transparent outline-none font-medium"
                />
              </div>

              {/* Real-time spot status */}
              <div className="flex flex-col justify-end">
                <div className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                  isDateBlocked 
                    ? 'bg-red-50 border-red-200 text-red-800' 
                    : remainingSpots <= 0 
                    ? 'bg-amber-50 border-amber-200 text-amber-800' 
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}>
                  <div>
                    <span className="font-bold block">
                      {isDateBlocked ? 'Data Bloqueada' : remainingSpots <= 0 ? 'Data Lotada' : 'Data Disponível'}
                    </span>
                    <span className="text-[10px] text-stone-500">
                      Capacidade: {availability.totalCapacity} | Ocupadas: {availability.bookedCapacity}
                    </span>
                  </div>
                  <span className="font-extrabold text-sm">
                    {isDateBlocked ? '🚫' : `${remainingSpots} vagas`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Pricing & Guests Selection */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-stone-100 pb-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#D4A017]" />
              3. Quantidade de Pessoas e Cálculo
            </h3>

            {establishment.priceType === 'per_person' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Full price tickets */}
                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-stone-800 block">Entradas Inteiras</span>
                      <span className="text-[11px] text-[#2D6A4F] font-bold">{formatCurrency(establishment.priceFull)} / cada</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setFullTickets(Math.max(0, fullTickets - 1))}
                        className="w-7 h-7 rounded-lg bg-white border border-stone-300 font-bold text-stone-700 hover:bg-stone-100 flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold text-xs">{fullTickets}</span>
                      <button
                        type="button"
                        onClick={() => setFullTickets(fullTickets + 1)}
                        className="w-7 h-7 rounded-lg bg-white border border-stone-300 font-bold text-stone-700 hover:bg-stone-100 flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Half price tickets */}
                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-stone-800 block">Meia-Entradas</span>
                      <span className="text-[11px] text-[#0077B6] font-bold">{formatCurrency(establishment.priceHalf)} / cada</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setHalfTickets(Math.max(0, halfTickets - 1))}
                        className="w-7 h-7 rounded-lg bg-white border border-stone-300 font-bold text-stone-700 hover:bg-stone-100 flex items-center justify-center"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-bold text-xs">{halfTickets}</span>
                      <button
                        type="button"
                        onClick={() => setHalfTickets(halfTickets + 1)}
                        className="w-7 h-7 rounded-lg bg-white border border-stone-300 font-bold text-stone-700 hover:bg-stone-100 flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {establishment.halfPriceDescription && (
                  <p className="text-[11px] text-stone-500 flex items-center gap-1">
                    <Info className="w-3 h-3 text-stone-400 shrink-0" />
                    <span>{establishment.halfPriceDescription}</span>
                  </p>
                )}
              </div>
            ) : (
              /* Full day mode */
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-stone-800 block">Total de Pessoas no Grupo</span>
                    <span className="text-[11px] text-stone-500">
                      Diária base inclui até {establishment.includedGuests || 1} pessoas.
                      {establishment.extraPersonPrice ? ` Adicional: ${formatCurrency(establishment.extraPersonPrice)}/pessoa.` : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFullDayGuests(Math.max(1, fullDayGuests - 1))}
                      className="w-7 h-7 rounded-lg bg-white border border-stone-300 font-bold text-stone-700 hover:bg-stone-100 flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-bold text-xs">{fullDayGuests}</span>
                    <button
                      type="button"
                      onClick={() => setFullDayGuests(fullDayGuests + 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-stone-300 font-bold text-stone-700 hover:bg-stone-100 flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Price Breakdown Box */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-1.5">
              <span className="font-bold text-emerald-950 block uppercase text-[10px] tracking-wider">
                Detalhamento dos Valores
              </span>

              {establishment.priceType === 'per_person' ? (
                <>
                  <div className="flex justify-between text-stone-700">
                    <span>Entrada Inteira: {breakdown.fullTickets} × {formatCurrency(breakdown.fullPriceUnit)}</span>
                    <span className="font-semibold">{formatCurrency(breakdown.fullTicketsTotal)}</span>
                  </div>
                  <div className="flex justify-between text-stone-700">
                    <span>Meia-Entrada: {breakdown.halfTickets} × {formatCurrency(breakdown.halfPriceUnit)}</span>
                    <span className="font-semibold">{formatCurrency(breakdown.halfTicketsTotal)}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between text-stone-700">
                    <span>Diária base (até {establishment.includedGuests} pessoas):</span>
                    <span className="font-semibold">{formatCurrency(breakdown.baseDailyTotal)}</span>
                  </div>
                  {(breakdown.extraGuestsCount || 0) > 0 && (
                    <div className="flex justify-between text-stone-700">
                      <span>Pessoas adicionais: {breakdown.extraGuestsCount} × {formatCurrency(breakdown.extraGuestUnitPrice)}</span>
                      <span className="font-semibold">{formatCurrency(breakdown.extraGuestsTotal)}</span>
                    </div>
                  )}
                </>
              )}

              <div className="border-t border-emerald-300 pt-2 mt-2 flex justify-between items-baseline font-bold text-emerald-950">
                <span className="text-sm">TOTAL:</span>
                <span className="text-xl font-extrabold text-[#2D6A4F] font-serif">
                  {formatCurrency(breakdown.grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Section 4: Pix Data for Eventual Refund */}
          <div className="space-y-3">
            <div className="border-b border-stone-100 pb-1.5 flex items-center justify-between">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#2D6A4F]" />
                4. Dados Pix (Para eventual devolução/estorno)
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Tipo da Chave <span className="text-red-500">*</span>
                </label>
                <select
                  id="select-pix-type"
                  value={pixKeyType}
                  onChange={(e) => setPixKeyType(e.target.value as PixKeyType)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none"
                >
                  <option value="cpf">CPF / CNPJ</option>
                  <option value="telefone">Telefone (WhatsApp)</option>
                  <option value="email">E-mail</option>
                  <option value="aleatoria">Chave Aleatória (EVP)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Chave Pix <span className="text-red-500">*</span>
                </label>
                <input
                  id="input-pix-key"
                  type="text"
                  required
                  placeholder="Informe a sua chave Pix"
                  value={pixKey}
                  onChange={(e) => setPixKey(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Nome do Titular do Pix <span className="text-red-500">*</span>
                </label>
                <input
                  id="input-pix-holder-name"
                  type="text"
                  required
                  placeholder="Nome completo do titular"
                  value={pixName}
                  onChange={(e) => setPixName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 5: Notes */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Observações ou Pedidos Especiais (opcional)
            </label>
            <textarea
              id="textarea-reservation-notes"
              rows={2}
              placeholder="Ex: Horário estimado de chegada, restrições alimentares, aniversariante, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-[#2D6A4F] outline-none resize-none"
            />
          </div>

          {/* WhatsApp Direct Notice */}
          <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              Ao clicar abaixo, sua solicitação será registrada e você será direcionado para o WhatsApp oficial da 
              <strong> VIVAÍ Reservas ({VIVAI_WHATSAPP_DISPLAY})</strong> com a mensagem pré-formatada para confirmação e pagamento.
            </span>
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-2 border-t border-stone-200">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 font-bold text-xs transition-colors"
            >
              Cancelar
            </button>
            <button
              id="btn-submit-reservation-whatsapp"
              type="submit"
              disabled={isSubmitting || isDateBlocked || isCapacityExceeded}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#2D6A4F] hover:bg-[#22543d] text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 ring-2 ring-[#D4A017]/40 disabled:opacity-50 disabled:pointer-events-none"
            >
              <Send className="w-4 h-4 text-[#F4C430]" />
              <span>{isSubmitting ? 'REGISTRANDO...' : 'ENVIAR SOLICITAÇÃO PELO WHATSAPP'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
