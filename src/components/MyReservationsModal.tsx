import React, { useState } from 'react';
import { Reservation } from '../types';
import { useVivaStore } from '../lib/store';
import { 
  formatCurrency, 
  formatDateBR, 
  formatPhone, 
  isCancellationAllowed,
  buildCancellationWhatsAppText,
  buildWhatsAppLink,
  VIVAI_WHATSAPP_NUMBER
} from '../lib/utils';
import { 
  X, 
  Search, 
  Calendar, 
  Users, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  XCircle, 
  Send,
  ExternalLink,
  ShieldCheck,
  Ban
} from 'lucide-react';

interface MyReservationsModalProps {
  onClose: () => void;
}

export const MyReservationsModal: React.FC<MyReservationsModalProps> = ({ onClose }) => {
  const { reservations, actions } = useVivaStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  
  // Cancellation dialog
  const [cancellingReservation, setCancellingReservation] = useState<Reservation | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelSuccessText, setCancelSuccessText] = useState<string | null>(null);

  // Filtered reservations
  const cleanedSearch = searchTerm.trim().toLowerCase().replace(/\D/g, '');
  const searchNormalized = searchTerm.trim().toLowerCase();

  const userReservations = reservations.filter((res) => {
    if (!searchTerm.trim()) return true;
    const phoneClean = res.customerPhone.replace(/\D/g, '');
    const matchesPhone = cleanedSearch.length > 3 && phoneClean.includes(cleanedSearch);
    const matchesCode = res.id.toLowerCase().includes(searchNormalized);
    const matchesName = res.customerName.toLowerCase().includes(searchNormalized);
    return matchesPhone || matchesCode || matchesName;
  });

  const handleConfirmCancel = async () => {
    if (!cancellingReservation) return;
    setIsCancelling(true);

    try {
      const updated = await actions.cancelReservation(cancellingReservation.id, cancelReason);
      if (updated) {
        const waText = buildCancellationWhatsAppText(updated, cancelReason);
        setCancelSuccessText(waText);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsCancelling(false);
    }
  };

  const getStatusBadge = (status: Reservation['status']) => {
    switch (status) {
      case 'Reserva confirmada':
        return (
          <div className="px-3.5 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-xs animate-pulse">
            <CheckCircle2 className="w-4 h-4 text-[#F4C430]" />
            <span>RESERVA CONFIRMADA</span>
          </div>
        );
      case 'Pagamento confirmado':
        return (
          <div className="px-3 py-1 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Pagamento Confirmado</span>
          </div>
        );
      case 'Aguardando pagamento':
        return (
          <div className="px-3 py-1 rounded-full bg-amber-500 text-white font-bold text-xs flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Aguardando Pagamento</span>
          </div>
        );
      case 'Solicitação recebida':
        return (
          <div className="px-3 py-1 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Solicitação Recebida</span>
          </div>
        );
      case 'Cancelada':
        return (
          <div className="px-3 py-1 rounded-full bg-rose-600 text-white font-bold text-xs flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" />
            <span>Cancelada</span>
          </div>
        );
      case 'Concluída':
        return (
          <div className="px-3 py-1 rounded-full bg-stone-700 text-white font-bold text-xs flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Concluída</span>
          </div>
        );
      default:
        return (
          <div className="px-3 py-1 rounded-full bg-stone-500 text-white font-bold text-xs">
            {status}
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      <div 
        id="my-reservations-modal"
        className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl border border-stone-200 flex flex-col max-h-[92vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-stone-200 bg-stone-50/95 flex items-center justify-between sticky top-0 z-10">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-[#0077B6] uppercase">
              Área do Cliente
            </span>
            <h2 className="text-xl font-bold text-stone-900 font-serif">
              Minhas Reservas e Solicitações
            </h2>
          </div>

          <button
            id="close-my-reservations-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-200/80 hover:bg-stone-300 text-stone-700 flex items-center justify-center transition-colors"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 sm:p-5 border-b border-stone-100 bg-white">
          <div className="relative">
            <input
              id="search-my-reservations-input"
              type="text"
              placeholder="Digite seu WhatsApp (com DDD) ou Código da Reserva (ex: VIV-7429)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-[#2D6A4F] focus:border-transparent outline-none shadow-xs"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
          <p className="text-[11px] text-stone-500 mt-1.5 pl-1">
            Consulte o andamento da sua reserva em tempo real.
          </p>
        </div>

        {/* Reservations List */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-4 flex-1">
          {userReservations.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-stone-800">
                Nenhuma reserva encontrada
              </h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Não localizamos reservas para a busca informada. Verifique o número de telefone ou código informado.
              </p>
            </div>
          ) : (
            userReservations.map((res) => {
              const canCancel = res.status !== 'Cancelada' && res.status !== 'Concluída' && isCancellationAllowed(res.date);

              return (
                <div
                  key={res.id}
                  id={`my-reservation-card-${res.id}`}
                  className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200 hover:border-emerald-500/40 shadow-xs hover:shadow-md transition-all space-y-4"
                >
                  {/* Top Line: Code & Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-sm text-[#2D6A4F] bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                        #{res.id}
                      </span>
                      <span className="text-xs text-stone-500">
                        Criada em {formatDateBR(res.createdAt.split('T')[0])}
                      </span>
                    </div>

                    <div>{getStatusBadge(res.status)}</div>
                  </div>

                  {/* Body: Establishment info & Reservation Specs */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      {res.establishmentCover && (
                        <img
                          src={res.establishmentCover}
                          alt={res.establishmentName}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-stone-200"
                        />
                      )}
                      <div>
                        <h4 className="font-bold text-stone-900 text-sm">
                          {res.establishmentName}
                        </h4>
                        <p className="text-xs text-stone-500">
                          {res.establishmentCity}, {res.establishmentState}
                        </p>
                        <p className="text-xs text-stone-600 mt-1">
                          Cliente: <strong>{res.customerName}</strong> ({formatPhone(res.customerPhone)})
                        </p>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs bg-stone-50 p-3 rounded-xl border border-stone-100">
                      <div className="flex justify-between">
                        <span className="text-stone-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#0077B6]" />
                          Data Reservada:
                        </span>
                        <strong className="text-stone-900">{formatDateBR(res.date)}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-500 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#2D6A4F]" />
                          Pessoas:
                        </span>
                        <strong className="text-stone-900">{res.totalGuests} pessoas</strong>
                      </div>
                      <div className="flex justify-between border-t border-stone-200 pt-1">
                        <span className="text-stone-600 font-bold flex items-center gap-1">
                          <CreditCard className="w-3.5 h-3.5 text-[#D4A017]" />
                          Valor Total:
                        </span>
                        <strong className="text-[#2D6A4F] font-serif text-sm">
                          {formatCurrency(res.totalAmount)}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Actions Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100">
                    <div className="text-[11px] text-stone-500">
                      Chave Pix para estorno: <strong className="text-stone-700">{res.pixKey}</strong> ({res.pixKeyType.toUpperCase()} - {res.pixName})
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Cancellation button */}
                      {canCancel && (
                        <button
                          id={`btn-cancel-reservation-${res.id}`}
                          onClick={() => {
                            setCancellingReservation(res);
                            setCancelReason('');
                            setCancelSuccessText(null);
                          }}
                          className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-colors flex items-center gap-1"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Cancelar Reserva</span>
                        </button>
                      )}

                      {/* WhatsApp contact support */}
                      <a
                        href={`https://wa.me/${VIVAI_WHATSAPP_NUMBER.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá! Gostaria de informações sobre minha solicitação #${res.id} para "${res.establishmentName}".`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-center gap-1.5 transition-colors"
                      >
                        <Send className="w-3 h-3 text-[#2D6A4F]" />
                        <span>Falar com VIVAÍ</span>
                        <ExternalLink className="w-3 h-3 opacity-60" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Cancellation Dialog Overlay */}
        {cancellingReservation && (
          <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-30 animate-in fade-in">
            <div className="bg-white w-full max-w-md rounded-2xl p-5 space-y-4 shadow-2xl border border-rose-200">
              {cancelSuccessText ? (
                <div className="text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-stone-900">
                    Cancelamento Registrado
                  </h3>
                  <p className="text-xs text-stone-600">
                    A vaga foi liberada em nosso calendário e o estorno no valor de{' '}
                    <strong>{formatCurrency(cancellingReservation.totalAmount)}</strong> será processado via Pix.
                  </p>
                  <a
                    href={buildWhatsAppLink(cancelSuccessText, VIVAI_WHATSAPP_NUMBER)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 rounded-xl bg-[#2D6A4F] text-white text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5 text-[#F4C430]" />
                    <span>ENVIAR FICHA DE CANCELAMENTO PELO WHATSAPP</span>
                  </a>
                  <button
                    onClick={() => {
                      setCancellingReservation(null);
                      setCancelSuccessText(null);
                    }}
                    className="w-full py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700"
                  >
                    Fechar
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                    <h3 className="text-sm font-bold text-rose-900 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                      Confirmar Cancelamento da Reserva #{cancellingReservation.id}
                    </h3>
                    <button
                      onClick={() => setCancellingReservation(null)}
                      className="text-stone-400 hover:text-stone-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-stone-600">
                    O cancelamento é permitido até 1 dia antes da data da reserva ({formatDateBR(cancellingReservation.date)}). Ao confirmar, a vaga será liberada imediatamente e sua chave Pix ({cancellingReservation.pixKey}) será utilizada para devolução.
                  </p>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-stone-700">
                      Motivo do Cancelamento (opcional):
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Ex: Imprevisto familiar, mudança de data, etc."
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      className="w-full p-2 text-xs border border-stone-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => setCancellingReservation(null)}
                      className="px-3 py-2 rounded-xl border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-100"
                    >
                      Voltar
                    </button>
                    <button
                      id="btn-confirm-cancel-now"
                      onClick={handleConfirmCancel}
                      disabled={isCancelling}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors shadow-xs"
                    >
                      {isCancelling ? 'Processando...' : 'Confirmar Cancelamento'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
