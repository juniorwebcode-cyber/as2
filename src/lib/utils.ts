import { Reservation, ReservationBreakdown } from '../types';

export const VIVAI_WHATSAPP_NUMBER = '+5566999911334';
export const VIVAI_WHATSAPP_DISPLAY = '(66) 99991-1334';

export function formatCurrency(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDateBR(dateStr: string | undefined): string {
  if (!dateStr) return '';
  // handles YYYY-MM-DD
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
  } catch {
    return dateStr;
  }
}

export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return phone;
}

export function sanitizePhone(phone: string): string {
  let digits = phone.replace(/\D/g, '');
  if (!digits.startsWith('55') && (digits.length === 10 || digits.length === 11)) {
    digits = '55' + digits;
  }
  return digits;
}

export function generateReservationCode(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `VIV-${randomNum}`;
}

export function isCancellationAllowed(reservationDate: string): boolean {
  if (!reservationDate) return false;
  const parts = reservationDate.split('-');
  if (parts.length !== 3) return false;
  
  const resYear = parseInt(parts[0], 10);
  const resMonth = parseInt(parts[1], 10) - 1;
  const resDay = parseInt(parts[2], 10);
  
  const targetDate = new Date(resYear, resMonth, resDay, 0, 0, 0);
  const now = new Date();
  
  // 1 day before: Difference in ms must be at least 24h or targetDate must be > tomorrow start
  const diffTime = targetDate.getTime() - now.getTime();
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  
  return diffDays >= 0.95; // at least 1 day before
}

/**
 * Builds exact formatted WhatsApp text for reservation request
 */
export function buildReservationWhatsAppText(res: {
  id: string;
  customerName: string;
  customerPhone: string;
  establishmentName: string;
  date: string;
  totalGuests: number;
  fullTickets: number;
  halfTickets: number;
  totalAmount: number;
  pixKey: string;
  pixKeyType: string;
  pixName: string;
  notes?: string;
  breakdown: ReservationBreakdown;
}): string {
  const dateFormatted = formatDateBR(res.date);
  const totalFormatted = formatCurrency(res.totalAmount);
  
  let ticketDetails = '';
  if (res.breakdown.priceType === 'per_person') {
    ticketDetails = `Entrada inteira: ${res.fullTickets} (${formatCurrency(res.breakdown.fullTicketsTotal)})\nMeia-entrada: ${res.halfTickets} (${formatCurrency(res.breakdown.halfTicketsTotal)})`;
  } else {
    ticketDetails = `Diária Completa: ${formatCurrency(res.breakdown.baseDailyTotal || res.totalAmount)}\nTotal de Pessoas: ${res.totalGuests}`;
  }

  return (
`🌿 VIVAÍ RESERVAS — NOVA SOLICITAÇÃO
Número da solicitação: ${res.id}
Nome: ${res.customerName}
WhatsApp: ${res.customerPhone}
Estabelecimento: ${res.establishmentName}
Data pretendida: ${dateFormatted}
Quantidade de pessoas: ${res.totalGuests}
${ticketDetails}
Valor total: ${totalFormatted}
Chave Pix: ${res.pixKey}
Tipo de chave Pix: ${res.pixKeyType.toUpperCase()}
Titular do Pix: ${res.pixName}
Observações: ${res.notes && res.notes.trim() ? res.notes.trim() : 'Nenhuma'}
Aguardando confirmação da VIVAÍ.`
  );
}

/**
 * Builds formatted WhatsApp text for cancellation request
 */
export function buildCancellationWhatsAppText(res: Reservation, reason: string): string {
  const dateFormatted = formatDateBR(res.date);
  const totalFormatted = formatCurrency(res.totalAmount);

  return (
`🚫 VIVAÍ RESERVAS — SOLICITAÇÃO DE CANCELAMENTO
Número da reserva: ${res.id}
Nome: ${res.customerName}
WhatsApp: ${res.customerPhone}
Estabelecimento: ${res.establishmentName}
Data da reserva: ${dateFormatted}
Quantidade de pessoas: ${res.totalGuests}
Valor a restituir: ${totalFormatted}
Chave Pix para devolução: ${res.pixKey}
Tipo de chave Pix: ${res.pixKeyType.toUpperCase()}
Titular do Pix: ${res.pixName}
Motivo do cancelamento: ${reason.trim() || 'Cancelamento solicitado pelo cliente'}
Solicito a confirmação do cancelamento e estorno conforme a política.`
  );
}

/**
 * Builds customer WhatsApp contact URL
 */
export function buildWhatsAppLink(text: string, targetPhone = VIVAI_WHATSAPP_NUMBER): string {
  const cleanPhone = targetPhone.replace(/\D/g, '');
  const encodedText = encodeURIComponent(text);
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
}
