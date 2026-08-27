import React, { useState } from 'react';
import { Establishment } from '../types';
import { formatCurrency } from '../lib/utils';
import { MapPin, Users, Star, Sparkles, ChevronLeft, ChevronRight, Heart } from 'lucide-react';

interface EstablishmentCardProps {
  establishment: Establishment;
  onSelect?: (establishment: Establishment) => void;
  onRequestReservation?: (establishment: Establishment) => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onClick?: () => void;
  onReserve?: () => void;
}

export const EstablishmentCard: React.FC<EstablishmentCardProps> = ({
  establishment,
  onSelect,
  onRequestReservation,
  isFavorite = false,
  onToggleFavorite,
  onClick,
  onReserve,
}) => {
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const images = establishment.images && establishment.images.length > 0 
    ? establishment.images 
    : [establishment.coverImage];

  const handleCardClick = () => {
    if (onClick) onClick();
    else if (onSelect) onSelect(establishment);
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div
      id={`establishment-card-${establishment.id}`}
      onClick={handleCardClick}
      className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100 hover:border-slate-200 flex flex-col cursor-pointer transform hover:-translate-y-1"
    >
      {/* Photo Container */}
      <div className="relative aspect-4/3 sm:aspect-16/11 w-full bg-slate-100 overflow-hidden">
        <img
          src={images[currentImgIndex]}
          alt={establishment.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
        />

        {/* Floating Favorite Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onToggleFavorite) onToggleFavorite();
          }}
          className="absolute top-3 right-3 bg-white/90 backdrop-blur-md p-2 rounded-full shadow-sm hover:bg-white transition-all z-10"
          aria-label="Favoritar"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isFavorite
                ? 'fill-rose-500 text-rose-500'
                : 'text-slate-400 hover:text-rose-500'
            }`}
          />
        </button>

        {/* Category & Featured Badge */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className="px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold bg-slate-900/80 text-white backdrop-blur-md shadow-xs">
            {establishment.category}
          </span>
          {establishment.featured && (
            <span className="px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-bold bg-[#D4A017] text-white flex items-center gap-1 shadow-xs">
              <Sparkles className="w-3 h-3 fill-white" />
              Destaque
            </span>
          )}
        </div>

        {/* Image Slider Controls (Only if > 1 image) */}
        {images.length > 1 && (
          <>
            <button
              id={`card-prev-img-${establishment.id}`}
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-slate-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md z-10"
              aria-label="Foto anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              id={`card-next-img-${establishment.id}`}
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-slate-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-md z-10"
              aria-label="Próxima foto"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Pagination Dots */}
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 z-10">
              {images.slice(0, 5).map((_, idx) => (
                <div
                  key={idx}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    idx === currentImgIndex
                      ? 'w-4 bg-white shadow-xs'
                      : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {/* Max Capacity Badge */}
        <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 text-white text-[11px] font-medium drop-shadow-md">
          <Users className="w-3.5 h-3.5 text-[#F4C430]" />
          <span>Até {establishment.maxCapacity} pessoas</span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Header Row: Title & Rating */}
          <div className="flex justify-between items-start mb-1 gap-2">
            <h3 className="font-bold text-slate-900 leading-tight text-base group-hover:text-[#D4A017] transition-colors line-clamp-1">
              {establishment.name}
            </h3>
            <div className="flex items-center gap-1 text-sm font-bold text-slate-800 shrink-0">
              <Star className="w-3.5 h-3.5 fill-[#D4A017] text-[#D4A017]" />
              <span>{establishment.rating.toFixed(1)}</span>
            </div>
          </div>

          {/* Location */}
          <p className="text-sm text-slate-500 mb-2 truncate">
            {establishment.city}, {establishment.state}
          </p>

          {/* Short Description */}
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
            {establishment.description}
          </p>
        </div>

        {/* Pricing & CTA Bottom Row */}
        <div className="mt-auto pt-3 border-t border-slate-100 flex items-end justify-between">
          {/* Price Tag */}
          <div className="flex flex-col">
            {establishment.priceType === 'per_person' ? (
              <>
                <span className="text-lg font-black text-slate-900 leading-tight">
                  {formatCurrency(establishment.priceFull)}
                </span>
                <span className="text-[10px] uppercase font-bold text-[#2D6A4F]">
                  por pessoa
                </span>
              </>
            ) : (
              <>
                <span className="text-lg font-black text-slate-900 leading-tight">
                  {formatCurrency(establishment.dailyPrice)}
                </span>
                <span className="text-[10px] uppercase font-bold text-teal-600">
                  diária completa ({establishment.includedGuests || 1} pessoas)
                </span>
              </>
            )}
          </div>

          {/* Action Button */}
          <button
            id={`btn-view-details-${establishment.id}`}
            onClick={(e) => {
              e.stopPropagation();
              handleCardClick();
            }}
            className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-[#D4A017] transition-colors shadow-xs"
          >
            Ver detalhes
          </button>
        </div>
      </div>
    </div>
  );
};
