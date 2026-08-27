import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Star, 
  ChevronLeft, 
  ChevronRight, 
  Link as LinkIcon, 
  Sparkles, 
  Check, 
  X, 
  Layers,
  AlertCircle,
  FolderPlus
} from 'lucide-react';

interface EstablishmentPhotoManagerProps {
  coverImage: string;
  images: string[];
  onChange: (coverImage: string, images: string[]) => void;
}

// Curated high quality eco-tourism photos for 1-click adding
const PRESET_PHOTO_COLLECTIONS = [
  {
    category: 'Cachoeiras & Rios',
    photos: [
      { name: 'Cachoeira Cristallina', url: 'https://images.unsplash.com/photo-1546548970-71785318a17b?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Queda d’Água Esmeralda', url: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Poço Natural Transparente', url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Rio de Águas Calmas', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Cânion e Cachoeira', url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Deck Fluvial', url: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=80' }
    ]
  },
  {
    category: 'Cabanas & Chalés',
    photos: [
      { name: 'Cabana A-Frame na Floresta', url: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Chalé com Lareira e Deck', url: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Quarto com Vista Panorâmica', url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Ofurô na Varanda', url: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Refúgio de Madeira', url: 'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1200&q=80' }
    ]
  },
  {
    category: 'Piscinas & Lazer',
    photos: [
      { name: 'Piscina com Vista Infinita', url: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Área Gourmet e Churrasqueira', url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Espreguiçadeiras e Solário', url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80' },
      { name: 'Pôr do Sol e Fogueira', url: 'https://images.unsplash.com/photo-1475483768296-6163e08872a1?auto=format&fit=crop&w=1200&q=80' }
    ]
  }
];

export const EstablishmentPhotoManager: React.FC<EstablishmentPhotoManagerProps> = ({
  coverImage,
  images,
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'url' | 'presets'>('upload');
  const [bulkUrls, setBulkUrls] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [processingProgress, setProcessingProgress] = useState('');

  // Make sure gallery list contains all unique valid photos
  const allImages = React.useMemo(() => {
    const list = [...(images || [])];
    if (coverImage && !list.includes(coverImage)) {
      list.unshift(coverImage);
    }
    return list.filter(Boolean);
  }, [coverImage, images]);

  // Client-side image resize / compression helper to keep app fast and smooth
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const maxWidth = 1600;
          const maxHeight = 1200;
          let width = img.width;
          let height = img.height;

          if (width > maxWidth || height > maxHeight) {
            if (width / height > maxWidth / maxHeight) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            } else {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL('image/jpeg', 0.85);
            resolve(compressed);
          } else {
            resolve(e.target?.result as string);
          }
        };
        img.onerror = () => {
          resolve(e.target?.result as string);
        };
        img.src = e.target?.result as string;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  };

  // Process multiple file uploads
  const handleFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (fileArray.length === 0) return;

    setIsProcessingFiles(true);
    setProcessingProgress(`Processando ${fileArray.length} ${fileArray.length === 1 ? 'foto' : 'fotos'}...`);

    try {
      const newBase64List: string[] = [];
      for (let i = 0; i < fileArray.length; i++) {
        setProcessingProgress(`Otimizando foto ${i + 1} de ${fileArray.length}...`);
        const b64 = await compressImage(fileArray[i]);
        if (b64) {
          newBase64List.push(b64);
        }
      }

      if (newBase64List.length > 0) {
        const updatedImages = [...allImages, ...newBase64List];
        const newCover = coverImage || updatedImages[0];
        onChange(newCover, updatedImages);
      }
    } catch (err) {
      console.error('Erro ao processar imagens:', err);
    } finally {
      setIsProcessingFiles(false);
      setProcessingProgress('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  // Bulk add URLs
  const handleAddBulkUrls = () => {
    const urls = bulkUrls
      .split(/[\n,]+/)
      .map(u => u.trim())
      .filter(u => u.startsWith('http://') || u.startsWith('https://') || u.startsWith('data:image/'));

    if (urls.length === 0) {
      alert('Por favor, cole ao menos um link de imagem válido (iniciando com https://).');
      return;
    }

    const updatedImages = [...allImages, ...urls];
    const newCover = coverImage || updatedImages[0];
    onChange(newCover, updatedImages);
    setBulkUrls('');
  };

  // Add 1 photo from preset collection
  const handleAddPresetPhoto = (url: string) => {
    if (allImages.includes(url)) return;
    const updatedImages = [...allImages, url];
    const newCover = coverImage || updatedImages[0];
    onChange(newCover, updatedImages);
  };

  // Add all photos from a preset collection category
  const handleAddCategoryPresets = (photos: { url: string }[]) => {
    const newUrls = photos.map(p => p.url).filter(url => !allImages.includes(url));
    if (newUrls.length === 0) return;
    const updatedImages = [...allImages, ...newUrls];
    const newCover = coverImage || updatedImages[0];
    onChange(newCover, updatedImages);
  };

  // Promote a photo to primary cover image
  const handleSetCover = (url: string) => {
    onChange(url, allImages);
  };

  // Move photo left/right
  const handleMove = (index: number, direction: 'left' | 'right') => {
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= allImages.length) return;

    const newArr = [...allImages];
    const temp = newArr[index];
    newArr[index] = newArr[targetIndex];
    newArr[targetIndex] = temp;

    // If first item changed, cover might change or remain specified
    onChange(coverImage || newArr[0], newArr);
  };

  // Remove photo
  const handleRemove = (urlToRemove: string) => {
    const updatedImages = allImages.filter(img => img !== urlToRemove);
    let newCover = coverImage;
    if (coverImage === urlToRemove) {
      newCover = updatedImages[0] || '';
    }
    onChange(newCover, updatedImages);
  };

  return (
    <div className="space-y-4 bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 shadow-xs">
      
      {/* Header with photo counter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#2D6A4F] flex items-center justify-center">
            <ImageIcon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-extrabold text-stone-900 text-sm flex items-center gap-1.5">
              <span>Fotos e Galeria do Estabelecimento</span>
            </h4>
            <p className="text-[11px] text-stone-500">
              Adicione várias fotos pelo computador/celular, links ou pelo nosso banco de imagens.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className={`px-2.5 py-1 rounded-xl text-xs font-bold ${
            allImages.length === 0
              ? 'bg-amber-100 text-amber-900'
              : 'bg-emerald-100 text-emerald-900'
          }`}>
            📸 {allImages.length} {allImages.length === 1 ? 'foto cadastrada' : 'fotos cadastradas'}
          </span>
        </div>
      </div>

      {/* Tabs for Adding Photos */}
      <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl max-w-md">
        <button
          type="button"
          onClick={() => setActiveTab('upload')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'upload'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload do Dispositivo</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('url')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'url'
              ? 'bg-white text-stone-900 shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <LinkIcon className="w-3.5 h-3.5" />
          <span>Links (URLs)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('presets')}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'presets'
              ? 'bg-white text-[#2D6A4F] shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D4A017]" />
          <span>Banco de Fotos</span>
        </button>
      </div>

      {/* TAB 1: DEVICE UPLOAD (DRAG & DROP + MULTIPLE FILES) */}
      {activeTab === 'upload' && (
        <div className="space-y-2 animate-in fade-in">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleFiles(e.target.files);
              }
            }}
            className="hidden"
            id="multi-image-file-input"
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
              isDragging
                ? 'border-[#2D6A4F] bg-emerald-50/70 scale-[1.01]'
                : 'border-stone-300 hover:border-[#2D6A4F] bg-stone-50/50 hover:bg-emerald-50/30'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-center justify-center text-[#2D6A4F]">
              <Upload className="w-6 h-6 animate-pulse" />
            </div>

            <div>
              <p className="text-xs font-bold text-stone-900">
                Clique para selecionar várias fotos ou arraste os arquivos aqui
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Suporta múltiplos arquivos simultâneos (PNG, JPG, JPEG, WebP)
              </p>
            </div>

            {isProcessingFiles && (
              <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold animate-pulse">
                <span>{processingProgress}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: BULK URLS */}
      {activeTab === 'url' && (
        <div className="space-y-2 animate-in fade-in bg-stone-50 p-3.5 rounded-2xl border border-stone-200">
          <label className="block text-xs font-bold text-stone-700">
            Adicionar Múltiplos Links de Fotos (um por linha ou separados por vírgula):
          </label>
          <textarea
            rows={3}
            value={bulkUrls}
            onChange={(e) => setBulkUrls(e.target.value)}
            placeholder="https://exemplo.com/foto1.jpg&#10;https://exemplo.com/foto2.jpg&#10;https://exemplo.com/foto3.jpg"
            className="w-full px-3 py-2 text-xs border border-stone-300 rounded-xl bg-white focus:ring-2 focus:ring-[#2D6A4F] outline-none font-mono"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-stone-500">
              Dica: Você pode colar quantos links quiser de uma só vez.
            </span>
            <button
              type="button"
              onClick={handleAddBulkUrls}
              className="px-4 py-2 bg-[#2D6A4F] hover:bg-[#22543d] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar Fotos</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: CURATED PRESETS */}
      {activeTab === 'presets' && (
        <div className="space-y-4 animate-in fade-in bg-stone-50 p-3.5 rounded-2xl border border-stone-200 max-h-72 overflow-y-auto">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-800">
              Fotos em Alta Resolução Prontas para Uso
            </span>
            <span className="text-[11px] text-stone-500">
              Clique em qualquer foto para adicionar
            </span>
          </div>

          <div className="space-y-3">
            {PRESET_PHOTO_COLLECTIONS.map((col) => (
              <div key={col.category} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-stone-700 uppercase tracking-wider">
                    {col.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAddCategoryPresets(col.photos)}
                    className="text-[10px] text-[#2D6A4F] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <FolderPlus className="w-3 h-3" />
                    <span>Adicionar Todas do Grupo</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {col.photos.map((p) => {
                    const isAdded = allImages.includes(p.url);
                    return (
                      <div
                        key={p.url}
                        onClick={() => !isAdded && handleAddPresetPhoto(p.url)}
                        className={`relative aspect-4/3 rounded-xl overflow-hidden border transition-all cursor-pointer group ${
                          isAdded
                            ? 'border-emerald-500 ring-2 ring-emerald-500 opacity-60 pointer-events-none'
                            : 'border-stone-200 hover:border-[#2D6A4F] hover:scale-105 shadow-xs'
                        }`}
                        title={p.name}
                      >
                        <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-stone-950/20 group-hover:bg-transparent transition-colors" />
                        {isAdded && (
                          <div className="absolute inset-0 bg-emerald-950/40 flex items-center justify-center text-white">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                        )}
                        <span className="absolute bottom-1 left-1 right-1 text-[9px] text-white font-medium truncate px-1 py-0.5 bg-black/50 rounded backdrop-blur-xs">
                          {p.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* CURRENT PHOTOS GALLERY & REORDER / COVER CONTROLS */}
      {/* ---------------------------------------------------- */}
      <div className="space-y-2 pt-2 border-t border-stone-100">
        <div className="flex items-center justify-between">
          <label className="text-xs font-extrabold text-stone-800 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#2D6A4F]" />
            <span>Fotos Cadastradas ({allImages.length})</span>
          </label>
          <span className="text-[10px] text-stone-500">
            A foto com estrela dourada ⭐ é a capa principal do site.
          </span>
        </div>

        {allImages.length === 0 ? (
          <div className="p-8 rounded-2xl bg-stone-50 border border-stone-200 text-center space-y-2">
            <ImageIcon className="w-8 h-8 text-stone-300 mx-auto" />
            <p className="text-xs text-stone-600 font-bold">Nenhuma foto adicionada ainda</p>
            <p className="text-[11px] text-stone-400 max-w-sm mx-auto">
              Adicione fotos acima pelo upload de arquivos, colando links ou escolhendo no nosso banco de fotos.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {allImages.map((imgUrl, idx) => {
              const isCover = coverImage === imgUrl || (!coverImage && idx === 0);

              return (
                <div
                  key={idx}
                  className={`relative group rounded-2xl overflow-hidden border transition-all flex flex-col bg-white shadow-xs ${
                    isCover
                      ? 'border-[#D4A017] ring-2 ring-[#D4A017]/50'
                      : 'border-stone-200 hover:border-stone-400'
                  }`}
                >
                  {/* Photo thumbnail */}
                  <div className="relative aspect-4/3 w-full bg-stone-100 overflow-hidden">
                    <img
                      src={imgUrl}
                      alt={`Foto ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Cover badge */}
                    {isCover ? (
                      <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-[#D4A017] text-white text-[10px] font-extrabold flex items-center gap-1 shadow-md">
                        <Star className="w-3 h-3 fill-white" />
                        <span>Capa</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetCover(imgUrl)}
                        className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-stone-900/80 hover:bg-[#D4A017] text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-all flex items-center gap-1 shadow-md cursor-pointer"
                        title="Definir esta foto como capa principal"
                      >
                        <Star className="w-3 h-3" />
                        <span>Definir Capa</span>
                      </button>
                    )}

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => handleRemove(imgUrl)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center opacity-90 hover:opacity-100 shadow-md transition-all cursor-pointer"
                      title="Excluir foto"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>

                    {/* Order index pill */}
                    <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/60 text-white text-[9px] font-mono">
                      #{idx + 1}
                    </span>
                  </div>

                  {/* Bottom reorder actions */}
                  <div className="p-1.5 bg-stone-50 border-t border-stone-100 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, 'left')}
                      className="p-1 rounded hover:bg-stone-200 text-stone-600 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                      title="Mover para esquerda"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>

                    <span className="text-[10px] font-bold text-stone-500 truncate px-1">
                      {isCover ? 'Principal' : `Foto ${idx + 1}`}
                    </span>

                    <button
                      type="button"
                      disabled={idx === allImages.length - 1}
                      onClick={() => handleMove(idx, 'right')}
                      className="p-1 rounded hover:bg-stone-200 text-stone-600 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                      title="Mover para direita"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
