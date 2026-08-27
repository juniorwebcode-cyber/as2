import React, { useRef } from 'react';
import { Category, CategoryItem } from '../types';
import { getCategoryIcon } from '../lib/icons';
import { 
  Compass,
  ChevronLeft,
  ChevronRight,
  Filter
} from 'lucide-react';

interface CategoryFilterProps {
  categories?: CategoryItem[];
  selectedCategory: Category | 'Todos';
  onSelectCategory: (cat: Category | 'Todos') => void;
  priceTypeFilter: 'all' | 'per_person' | 'full_day';
  onPriceTypeFilterChange: (type: 'all' | 'per_person' | 'full_day') => void;
  selectedCity: string;
  onSelectCity: (city: string) => void;
  cities: string[];
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories = [],
  selectedCategory,
  onSelectCategory,
  priceTypeFilter,
  onPriceTypeFilterChange,
  selectedCity,
  onSelectCity,
  cities,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -260 : 260;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Only show active categories
  const activeCategories = categories.filter(c => c.active !== false);

  return (
    <div className="w-full bg-white border-b border-slate-100 shadow-2xs transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between gap-2 sm:gap-4 py-2 sm:py-3">
          
          {/* Scrollable Categories List */}
          <div className="relative flex-1 flex items-center min-w-0 max-w-full">
            {/* Scroll Left Button */}
            <button
              id="scroll-categories-left-btn"
              onClick={() => scroll('left')}
              className="hidden md:flex items-center justify-center w-7 h-7 rounded-full bg-white shadow-sm border border-slate-200 text-slate-500 hover:text-slate-900 hover:scale-105 transition-all shrink-0 mr-2 z-10"
              aria-label="Rolar para a esquerda"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Container */}
            <div
              ref={scrollRef}
              className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar scroll-smooth py-1 px-1 w-full max-w-full"
            >
              {/* 'Todos' category button */}
              <button
                id="cat-btn-todos"
                onClick={() => onSelectCategory('Todos')}
                className={`flex flex-col items-center gap-1.5 group cursor-pointer shrink-0 transition-all active:scale-95 ${
                  selectedCategory === 'Todos'
                    ? 'border-b-2 border-[#D4A017] pb-1 text-slate-900 opacity-100 font-bold'
                    : 'opacity-60 hover:opacity-100 pb-1 text-slate-600 font-medium'
                }`}
              >
                <div className={`w-6 h-6 flex items-center justify-center transition-transform group-hover:scale-110 ${
                  selectedCategory === 'Todos' ? 'text-[#D4A017]' : 'text-slate-600'
                }`}>
                  <Compass className="w-5 h-5" />
                </div>
                <span className={`text-[11px] sm:text-xs whitespace-nowrap ${
                  selectedCategory === 'Todos' ? 'text-slate-900 font-bold' : 'text-slate-600'
                }`}>
                  Todos
                </span>
              </button>

              {/* Dynamic categories */}
              {activeCategories.map((cat) => {
                const IconComponent = getCategoryIcon(cat.iconName);
                const isSelected = selectedCategory === cat.name;

                return (
                  <button
                    key={cat.id}
                    id={`cat-btn-${cat.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    onClick={() => onSelectCategory(cat.name)}
                    className={`flex flex-col items-center gap-1.5 group cursor-pointer shrink-0 transition-all active:scale-95 ${
                      isSelected
                        ? 'border-b-2 border-[#D4A017] pb-1 text-slate-900 opacity-100 font-bold'
                        : 'opacity-60 hover:opacity-100 pb-1 text-slate-600 font-medium'
                    }`}
                  >
                    <div className={`w-6 h-6 flex items-center justify-center transition-transform group-hover:scale-110 ${
                      isSelected ? 'text-[#D4A017]' : 'text-slate-600'
                    }`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className={`text-[11px] sm:text-xs whitespace-nowrap ${
                      isSelected ? 'text-slate-900 font-bold' : 'text-slate-600'
                    }`}>
                      {cat.label || cat.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Scroll Right Button */}
            <button
              id="scroll-categories-right-btn"
              onClick={() => scroll('right')}
              className="hidden md:flex items-center justify-center w-7 h-7 rounded-full bg-white shadow-sm border border-slate-200 text-slate-500 hover:text-slate-900 hover:scale-105 transition-all shrink-0 ml-2 z-10"
              aria-label="Rolar para a direita"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Filter Pill Controls: Price Mode & City Selector */}
          <div className="hidden lg:flex items-center gap-2 shrink-0 border-l border-slate-100 pl-4">
            {/* Price Type Filter */}
            <div className="flex items-center bg-slate-50 p-1 rounded-full border border-slate-200 text-xs font-medium shrink-0">
              <button
                id="filter-price-all-btn"
                onClick={() => onPriceTypeFilterChange('all')}
                className={`px-3 py-1 rounded-full transition-all ${
                  priceTypeFilter === 'all'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Todos
              </button>
              <button
                id="filter-price-person-btn"
                onClick={() => onPriceTypeFilterChange('per_person')}
                className={`px-3 py-1 rounded-full transition-all ${
                  priceTypeFilter === 'per_person'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Por pessoa
              </button>
              <button
                id="filter-price-daily-btn"
                onClick={() => onPriceTypeFilterChange('full_day')}
                className={`px-3 py-1 rounded-full transition-all ${
                  priceTypeFilter === 'full_day'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Diária
              </button>
            </div>

            {/* City Dropdown */}
            <div className="relative shrink-0">
              <select
                id="filter-city-select"
                value={selectedCity}
                onChange={(e) => onSelectCity(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 text-slate-700 font-medium rounded-full py-1.5 pl-3 pr-7 focus:outline-none focus:ring-2 focus:ring-[#00B4D8] cursor-pointer appearance-none"
              >
                <option value="all">Todas as Cidades</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <Filter className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
