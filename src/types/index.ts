export type PriceType = 'per_person' | 'full_day';

export type PixKeyType = 'cpf' | 'telefone' | 'email' | 'aleatoria';

export type ReservationStatus =
  | 'Solicitação recebida'
  | 'Aguardando pagamento'
  | 'Pagamento confirmado'
  | 'Reserva confirmada'
  | 'Cancelada'
  | 'Concluída';

export type Category = string;

export interface CategoryItem {
  id: string;
  name: string;
  label: string;
  iconName: string;
  active?: boolean;
  order?: number;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Establishment {
  id: string;
  name: string;
  category: Category;
  city: string;
  state: string;
  address: string;
  description: string;
  coverImage: string;
  images: string[];
  priceType: PriceType;
  
  // For 'per_person'
  priceFull?: number;
  priceHalf?: number;
  halfPriceDescription?: string;

  // For 'full_day'
  dailyPrice?: number;
  includedGuests?: number;
  extraPersonPrice?: number;

  maxCapacity: number;
  structure: string[];
  rules: string[];
  importantInfo: string;
  openingHours: string;
  cancellationPolicy: string;
  whatsappNumber: string;
  
  // Optional custom Pix for establishment
  pixKey?: string;
  pixKeyType?: PixKeyType;
  pixName?: string;

  rating: number;
  reviewCount: number;
  active: boolean;
  featured?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface DayAvailability {
  id?: string;
  establishmentId: string;
  date: string; // YYYY-MM-DD
  totalCapacity: number;
  bookedCapacity: number; // Consumed only on 'Reserva confirmada'
  isBlocked: boolean;
  notes?: string;
  updatedAt?: string;
}

export interface ReservationBreakdown {
  priceType: PriceType;
  fullTickets: number;
  fullPriceUnit: number;
  fullTicketsTotal: number;
  halfTickets: number;
  halfPriceUnit: number;
  halfTicketsTotal: number;
  baseDailyTotal?: number;
  extraGuestsCount?: number;
  extraGuestUnitPrice?: number;
  extraGuestsTotal?: number;
  grandTotal: number;
}

export interface Reservation {
  id: string; // e.g. VIV-8492
  establishmentId: string;
  establishmentName: string;
  establishmentCity: string;
  establishmentState: string;
  establishmentCover: string;
  
  customerName: string;
  customerPhone: string; // WhatsApp
  date: string; // YYYY-MM-DD
  totalGuests: number;
  fullTickets: number;
  halfTickets: number;
  
  priceType: PriceType;
  breakdown: ReservationBreakdown;
  totalAmount: number;
  
  pixKey: string;
  pixKeyType: PixKeyType;
  pixName: string;
  notes?: string;
  
  status: ReservationStatus;
  adminNotes?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  uid: string;
  email: string;
  name: string;
  role: 'admin';
}
