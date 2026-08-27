import React from 'react';
import { 
  Waves, 
  Home, 
  Trees, 
  Sailboat, 
  Tent, 
  SunMedium, 
  Sparkles, 
  PartyPopper,
  Compass,
  Mountain,
  Palmtree,
  Fish,
  Utensils,
  Coffee,
  Beer,
  Music,
  Camera,
  Footprints,
  Flame,
  Heart,
  Star,
  Bed,
  Car,
  Bike,
  Shield,
  Anchor,
  MapPin,
  Building,
  TreePine,
  Sunset,
  Binoculars,
  Wine,
  Activity,
  Smile,
  Flower2,
  Key,
  ShieldCheck,
  Zap,
  Globe,
  Sun,
  Moon,
  CloudSun,
  Eye,
  Gift,
  Award,
  Crown,
  Tag,
  Bookmark,
  Navigation,
  Luggage,
  Hotel
} from 'lucide-react';

export interface IconDefinition {
  name: string;
  label: string;
  category: 'nature' | 'places' | 'activities' | 'amenities' | 'general';
  icon: React.ComponentType<{ className?: string }>;
}

export const AVAILABLE_CATEGORY_ICONS: IconDefinition[] = [
  // Nature & Outdoors
  { name: 'Waves', label: 'Cachoeiras / Rios', category: 'nature', icon: Waves },
  { name: 'Trees', label: 'Árvores / Natureza', category: 'nature', icon: Trees },
  { name: 'TreePine', label: 'Bosque / Pinheiros', category: 'nature', icon: TreePine },
  { name: 'Mountain', label: 'Montanhas / Serras', category: 'nature', icon: Mountain },
  { name: 'Palmtree', label: 'Palmeiras / Balneários', category: 'nature', icon: Palmtree },
  { name: 'SunMedium', label: 'Sol / Verão', category: 'nature', icon: SunMedium },
  { name: 'Sunset', label: 'Pôr do Sol / Mirantes', category: 'nature', icon: Sunset },
  { name: 'CloudSun', label: 'Clima / Ao Ar Livre', category: 'nature', icon: CloudSun },
  { name: 'Flower2', label: 'Flores / Jardins', category: 'nature', icon: Flower2 },

  // Places & Stays
  { name: 'Home', label: 'Chácaras / Casas', category: 'places', icon: Home },
  { name: 'Tent', label: 'Camping / Acampamento', category: 'places', icon: Tent },
  { name: 'Sparkles', label: 'Cabanas / Glamping / Luxo', category: 'places', icon: Sparkles },
  { name: 'Bed', label: 'Hospedagem / Pousadas', category: 'places', icon: Bed },
  { name: 'Hotel', label: 'Hotel / Suítes', category: 'places', icon: Hotel },
  { name: 'Building', label: 'Complexo Turístico', category: 'places', icon: Building },
  { name: 'Key', label: 'Locação / Temporada', category: 'places', icon: Key },

  // Activities & Adventures
  { name: 'Sailboat', label: 'Ranchos / Barcos / Náutica', category: 'activities', icon: Sailboat },
  { name: 'Anchor', label: 'Marina / Lago do Manso', category: 'activities', icon: Anchor },
  { name: 'Fish', label: 'Pesca / Flutuação', category: 'activities', icon: Fish },
  { name: 'Footprints', label: 'Trilhas / Ecoturismo', category: 'activities', icon: Footprints },
  { name: 'Binoculars', label: 'Observação / Aves / Safári', category: 'activities', icon: Binoculars },
  { name: 'Compass', label: 'Experiências / Guias', category: 'activities', icon: Compass },
  { name: 'Activity', label: 'Esportes Radicais / Aventura', category: 'activities', icon: Activity },
  { name: 'Camera', label: 'Fotografia / Mirantes', category: 'activities', icon: Camera },
  { name: 'Bike', label: 'Cicloturismo / Pedal', category: 'activities', icon: Bike },
  { name: 'Car', label: 'Off-Road / Passeios 4x4', category: 'activities', icon: Car },

  // Events & Amenities
  { name: 'PartyPopper', label: 'Eventos / Festas', category: 'amenities', icon: PartyPopper },
  { name: 'Flame', label: 'Luau / Fogueira / Churrasco', category: 'amenities', icon: Flame },
  { name: 'Utensils', label: 'Gastronomia Rural / Restaurante', category: 'amenities', icon: Utensils },
  { name: 'Coffee', label: 'Café Colonial / Fazenda', category: 'amenities', icon: Coffee },
  { name: 'Beer', label: 'Cervejarias / Chopp', category: 'amenities', icon: Beer },
  { name: 'Wine', label: 'Vinícolas / Degustação', category: 'amenities', icon: Wine },
  { name: 'Music', label: 'Música / Shows / Festivais', category: 'amenities', icon: Music },
  { name: 'Smile', label: 'Lazer Família / Kids', category: 'amenities', icon: Smile },

  // General & Highlights
  { name: 'Star', label: 'Destaques / Premium', category: 'general', icon: Star },
  { name: 'Heart', label: 'Romântico / Casais', category: 'general', icon: Heart },
  { name: 'ShieldCheck', label: 'Segurança / Certificado', category: 'general', icon: ShieldCheck },
  { name: 'Crown', label: 'VIP / Exclusivo', category: 'general', icon: Crown },
  { name: 'MapPin', label: 'Pontos Turísticos', category: 'general', icon: MapPin },
  { name: 'Luggage', label: 'Viagens / Roteiros', category: 'general', icon: Luggage },
  { name: 'Award', label: 'Mais Recomendados', category: 'general', icon: Award }
];

const ICONS_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Waves,
  Home,
  Trees,
  Sailboat,
  Tent,
  SunMedium,
  Sparkles,
  PartyPopper,
  Compass,
  Mountain,
  Palmtree,
  Fish,
  Utensils,
  Coffee,
  Beer,
  Music,
  Camera,
  Footprints,
  Flame,
  Heart,
  Star,
  Bed,
  Car,
  Bike,
  Shield,
  Anchor,
  MapPin,
  Building,
  TreePine,
  Sunset,
  Binoculars,
  Wine,
  Activity,
  Smile,
  Flower2,
  Key,
  ShieldCheck,
  Zap,
  Globe,
  Sun,
  Moon,
  CloudSun,
  Eye,
  Gift,
  Award,
  Crown,
  Tag,
  Bookmark,
  Navigation,
  Luggage,
  Hotel
};

/**
 * Returns the Lucide icon component for a given icon name string.
 * Falls back safely to Compass if not found.
 */
export function getCategoryIcon(iconName?: string): React.ComponentType<{ className?: string }> {
  if (!iconName) return Compass;
  return ICONS_MAP[iconName] || Compass;
}
