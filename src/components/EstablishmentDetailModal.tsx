import React, { useState } from 'react';
import { Establishment } from '../types';
import { useVivaStore } from '../lib/store';
import { formatCurrency, formatDateBR, VIVAI_WHATSAPP_NUMBER } from '../lib/utils';
import { 
  X, 
  MapPin, 
  Star, 
  Users, 
  Clock, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  Calendar as CalendarIcon, 
  Phone, 
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Info,
  ExternalLink
} from 'lucide-react';

interface EstablishmentDetailModalProps {
  establishment: Establishment | null;
  onClose: () => void;
  onRequestReservation: (establishment: Establishment, preselectedDate?: string) => void;
}

export const EstablishmentDetailModal: React.FC<EstablishmentDetailModalProps> = ({
  establishment,
  onClose,
  onRequestReservation,
}) => {
  const { getAvailability } = useVivaStore();
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>('');
  const [currentMonthOffset, setCurrentMonthOffset] = useState(0);

  if (!establishment) return null;

  const images = establishment.images && establishment.images.length > 0
    ? establishment.images
    : [establishment.coverImage];

  // Calendar calculations
  const today = new Date();
  const targetMonth = new Date(today.getFullYear(), today.getMonth() + currentMonthOffset, 1);
  const monthName = targetMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0).getDate();
  const firstDayOfWeek = targetMonth.getDay(); // 0 = Sunday

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dateStr = `${targetMonth.getFullYear()}-${String(targetMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const availability = getAvailability(establishment.id, dateStr);
    
    // Check if past date
    const checkDate = new Date(targetMonth.getFullYear(), targetMonth.getMonth(), day, 23, 59, 59);
    const isPast = checkDate.getTime() < today.getTime() - 86400000;
    
    const remainingSpots = Math.max(0, availability.totalCapacity - availability.bookedCapacity);
    const isFull = remainingSpots <= 0;
    const isBlocked = availability.isBlocked;

    return {
      day,
      dateStr,
      isPast,
      isBlocked,
      isFull,
      remainingSpots,
      totalCapacity: availability.totalCapacity,
      bookedCapacity: availability.bookedCapacity,
      notes: availability.notes
    };
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div 
        id="establishment-detail-modal"
        className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-stone-200 flex flex-col max-h-[92vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header Bar with Close Button */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-200 bg-stone-50/90 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#2D6A4F] text-white">
              {establishment.category}
            </span>
            <div className="flex items-center gap-1 text-xs text-stone-600 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#0077B6]" />
              <span>{establishment.city}, {establishment.state}</span>
            </div>
          </div>

          <button
            id="close-establishment-detail-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-700 flex items-center justify-center transition-colors"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* Photo Gallery with Carousel & Thumbnails */}
          <div className="space-y-2">
            <div className="relative aspect-16/9 sm:aspect-21/9 w-full rounded-2xl overflow-hidden bg-stone-900 shadow-md group">
              <img
                src={images[activePhotoIndex]}
                alt={establishment.name}
                className="w-full h-full object-cover transition-all duration-300"
              />

              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActivePhotoIndex((prev) => (prev - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-stone-800 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setActivePhotoIndex((prev) => (prev + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-stone-800 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white text-xs font-semibold">
                {activePhotoIndex + 1} / {images.length}
              </div>
            </div>

            {/* Gallery Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`relative w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      idx === activePhotoIndex
                        ? 'border-[#2D6A4F] ring-2 ring-[#D4A017]'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="Miniatura" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Quick Highlights */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-serif leading-tight">
                {establishment.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-stone-600">
                <span className="flex items-center gap-1 font-bold text-stone-900">
                  <Star className="w-4 h-4 fill-[#D4A017] text-[#D4A017]" />
                  {establishment.rating.toFixed(2)} ({establishment.reviewCount} avaliações)
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#0077B6]" />
                  {establishment.address || `${establishment.city}, ${establishment.state}`}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-medium text-emerald-800">
                  <Users className="w-3.5 h-3.5" />
                  Capacidade máx: {establishment.maxCapacity} pessoas
                </span>
              </div>
            </div>

            {/* WhatsApp Direct Contact Button */}
            <a
              href={`https://wa.me/${VIVAI_WHATSAPP_NUMBER.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá! Gostaria de tirar dúvidas sobre o estabelecimento "${establishment.name}" em ${establishment.city}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 transition-colors shrink-0"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Dúvidas no WhatsApp</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          </div>

          {/* Pricing Highlight Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0077B6]">
                Formato de Cobrança: {establishment.priceType === 'per_person' ? 'Por Pessoa / Entrada' : 'Diária Completa'}
              </span>
              
              {establishment.priceType === 'per_person' ? (
                <div className="space-y-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#2D6A4F] font-serif">
                      {formatCurrency(establishment.priceFull)}
                    </span>
                    <span className="text-xs text-stone-600 font-semibold">/ pessoa (inteira)</span>
                  </div>
                  {establishment.priceHalf !== undefined && (
                    <p className="text-xs text-stone-600">
                      <strong className="text-emerald-900">Meia-entrada: {formatCurrency(establishment.priceHalf)}</strong>{' '}
                      — {establishment.halfPriceDescription || 'Válido para crianças, estudantes e idosos.'}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#2D6A4F] font-serif">
                      {formatCurrency(establishment.dailyPrice)}
                    </span>
                    <span className="text-xs text-stone-600 font-semibold">/ diária exclusiva</span>
                  </div>
                  <p className="text-xs text-stone-600">
                    Inclui até <strong>{establishment.includedGuests || 1} pessoas</strong> no pacote base.
                    {establishment.extraPersonPrice ? ` Adicional: ${formatCurrency(establishment.extraPersonPrice)} por pessoa excedente.` : ''}
                  </p>
                </div>
              )}
            </div>

            {/* Quick Action */}
            <button
              id="detail-modal-cta-btn"
              onClick={() => onRequestReservation(establishment, selectedCalendarDate)}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#2D6A4F] hover:bg-[#22543d] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 shrink-0 ring-2 ring-[#D4A017]/40"
            >
              <Sparkles className="w-4 h-4 text-[#F4C430]" />
              <span>SOLICITAR RESERVA</span>
            </button>
          </div>

          {/* Description Section */}
          <div className="space-y-2">
            <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
              <Info className="w-4 h-4 text-[#2D6A4F]" />
              Sobre o Local
            </h2>
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">
              {establishment.description}
            </p>
          </div>

          {/* Structure & Amenities */}
          {establishment.structure && establishment.structure.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" />
                Estrutura e Comodidades
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {establishment.structure.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100 text-xs font-medium text-emerald-950"
                  >
                    <div className="w-2 h-2 rounded-full bg-[#2D6A4F] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Availability Calendar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200 space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[#0077B6]" />
                  Calendário de Disponibilidade em Tempo Real
                </h2>
                <p className="text-xs text-stone-500">
                  Consulte os dias livres, vagas restantes ou datas bloqueadas. Clique em uma data para preencher sua reserva.
                </p>
              </div>

              {/* Month Navigation */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => setCurrentMonthOffset((prev) => Math.max(0, prev - 1))}
                  disabled={currentMonthOffset === 0}
                  className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-stone-800 capitalize min-w-[130px] text-center">
                  {monthName}
                </span>
                <button
                  onClick={() => setCurrentMonthOffset((prev) => prev + 1)}
                  className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Days of week header */}
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-stone-400 uppercase py-1">
              <span>Dom</span>
              <span>Seg</span>
              <span>Ter</span>
              <span>Qua</span>
              <span>Qui</span>
              <span>Sex</span>
              <span>Sáb</span>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Empty leading days */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} className="h-16 rounded-xl bg-stone-50/40" />
              ))}

              {daysArray.map((dayItem) => {
                const isSelected = selectedCalendarDate === dayItem.dateStr;

                return (
                  <button
                    key={dayItem.dateStr}
                    id={`cal-day-${dayItem.dateStr}`}
                    disabled={dayItem.isPast || dayItem.isBlocked || dayItem.isFull}
                    onClick={() => setSelectedCalendarDate(dayItem.dateStr)}
                    className={`h-16 rounded-xl p-1 flex flex-col justify-between text-left transition-all border ${
                      isSelected
                        ? 'border-[#2D6A4F] bg-emerald-50 ring-2 ring-[#D4A017]'
                        : dayItem.isPast
                        ? 'bg-stone-50 border-stone-100 opacity-40 cursor-not-allowed'
                        : dayItem.isBlocked
                        ? 'bg-red-50/70 border-red-200 opacity-80 cursor-not-allowed'
                        : dayItem.isFull
                        ? 'bg-amber-50/80 border-amber-200 cursor-not-allowed'
                        : 'bg-white border-stone-200 hover:border-emerald-500 hover:bg-emerald-50/30'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className={`text-xs font-bold ${
                        isSelected ? 'text-[#2D6A4F]' : dayItem.isPast ? 'text-stone-400' : 'text-stone-800'
                      }`}>
                        {dayItem.day}
                      </span>
                    </div>

                    <div className="mt-auto">
                      {dayItem.isPast ? (
                        <span className="text-[8.5px] text-stone-400 block truncate leading-tight">Passado</span>
                      ) : dayItem.isBlocked ? (
                        <span className="text-[8.5px] font-bold text-red-600 block truncate leading-tight">Bloqueado</span>
                      ) : dayItem.isFull ? (
                        <span className="text-[8.5px] font-bold text-amber-700 block truncate leading-tight">LOTADO</span>
                      ) : (
                        <span className="text-[8.5px] font-semibold text-emerald-700 block truncate leading-tight">
                          {dayItem.remainingSpots} vagas
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Date Notice & Action */}
            {selectedCalendarDate && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs">
                <span className="text-emerald-900 font-medium">
                  Data selecionada: <strong>{formatDateBR(selectedCalendarDate)}</strong>
                </span>
                <button
                  onClick={() => onRequestReservation(establishment, selectedCalendarDate)}
                  className="px-3 py-1.5 rounded-lg bg-[#2D6A4F] text-white font-bold hover:bg-[#22543d] transition-colors"
                >
                  Continuar com esta data
                </button>
              </div>
            )}

            {/* Calendar Legend */}
            <div className="flex flex-wrap items-center gap-3 pt-2 text-[10px] text-stone-500 border-t border-stone-100">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-100 border border-emerald-300" />
                Disponível
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-100 border border-amber-300" />
                Data Lotada
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-red-100 border border-red-300" />
                Bloqueado
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-stone-100 border border-stone-200" />
                Data passada
              </span>
            </div>
          </div>

          {/* Rules, Important Info & Cancellation Policy Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Rules */}
            {establishment.rules && establishment.rules.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/70 space-y-2">
                <h3 className="text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-700" />
                  Regras de Convivência
                </h3>
                <ul className="space-y-1.5 text-xs text-amber-900">
                  {establishment.rules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Important Info & Hours */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
              <div>
                <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <Clock className="w-4 h-4 text-[#0077B6]" />
                  Horário de Funcionamento
                </h3>
                <p className="text-xs text-stone-700">{establishment.openingHours}</p>
              </div>

              <div>
                <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <ShieldCheck className="w-4 h-4 text-[#2D6A4F]" />
                  Política de Cancelamento
                </h3>
                <p className="text-xs text-stone-700">{establishment.cancellationPolicy}</p>
              </div>

              {establishment.importantInfo && (
                <div className="text-xs text-stone-600 pt-2 border-t border-stone-200">
                  <strong>Aviso importante:</strong> {establishment.importantInfo}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Modal Sticky Footer CTA */}
        <div className="p-4 bg-white border-t border-stone-200 sticky bottom-0 z-20 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-500">Valor a partir de:</span>
            <span className="text-xl font-bold text-[#2D6A4F] font-serif">
              {establishment.priceType === 'per_person' 
                ? formatCurrency(establishment.priceFull) + ' / pessoa'
                : formatCurrency(establishment.dailyPrice) + ' / diária'}
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 font-bold text-xs transition-colors w-1/3 sm:w-auto"
            >
              Voltar
            </button>
            <button
              id="sticky-modal-reserve-btn"
              onClick={() => onRequestReservation(establishment, selectedCalendarDate)}
              className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-[#2D6A4F] hover:bg-[#22543d] text-white font-bold text-xs shadow-md transition-all ring-2 ring-[#D4A017]/40 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F4C430]" />
              <span>SOLICITAR RESERVA AGORA</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
