import { Establishment, CategoryItem } from '../types';

export const INITIAL_CATEGORIES: CategoryItem[] = [
  { 
    id: 'cat-01', 
    name: 'Cachoeiras', 
    label: 'Cachoeiras', 
    iconName: 'Waves', 
    active: true, 
    order: 1, 
    description: 'Cachoeiras paradisíacas, banhos de rio refrescantes e piscinas naturais cristalinas.' 
  },
  { 
    id: 'cat-02', 
    name: 'Chácaras', 
    label: 'Chácaras', 
    iconName: 'Home', 
    active: true, 
    order: 2, 
    description: 'Chácaras completas com piscina, campo e churrasqueira para famílias e amigos.' 
  },
  { 
    id: 'cat-03', 
    name: 'Sítios', 
    label: 'Sítios', 
    iconName: 'Trees', 
    active: true, 
    order: 3, 
    description: 'Sítios rurais em meio à natureza nativa do Cerrado e Pantanal com ar puro.' 
  },
  { 
    id: 'cat-04', 
    name: 'Ranchos', 
    label: 'Ranchos', 
    iconName: 'Sailboat', 
    active: true, 
    order: 4, 
    description: 'Ranchos beira-lago no Manso e rios com deck náutico privativo para lanchas e pesca.' 
  },
  { 
    id: 'cat-05', 
    name: 'Cabanas', 
    label: 'Cabanas', 
    iconName: 'Sparkles', 
    active: true, 
    order: 5, 
    description: 'Cabanas e chalés aconchegantes com hidromassagem e vista para a serra.' 
  },
  { 
    id: 'cat-06', 
    name: 'Camping', 
    label: 'Camping', 
    iconName: 'Tent', 
    active: true, 
    order: 6, 
    description: 'Áreas de acampamento estruturadas com banheiros, energia e segurança total.' 
  },
  { 
    id: 'cat-07', 
    name: 'Day Use', 
    label: 'Day Use', 
    iconName: 'SunMedium', 
    active: true, 
    order: 7, 
    description: 'Passe o dia curtindo lazer, piscinas e restaurante com tranquilidade.' 
  },
  { 
    id: 'cat-08', 
    name: 'Espaços para eventos', 
    label: 'Eventos', 
    iconName: 'PartyPopper', 
    active: true, 
    order: 8, 
    description: 'Espaços amplos e estruturados para casamentos no campo, confraternizações e retiros.' 
  },
  { 
    id: 'cat-09', 
    name: 'Experiências', 
    label: 'Experiências', 
    iconName: 'Compass', 
    active: true, 
    order: 9, 
    description: 'Flutuação em águas azuis, trilhas guiadas, cavernas e tirolesas radicais.' 
  }
];

export const INITIAL_ESTABLISHMENTS: Establishment[] = [
  {
    id: 'est-01',
    name: 'Cachoeira Vale das Águas Cristalinas',
    category: 'Cachoeiras',
    city: 'Chapada dos Guimarães',
    state: 'MT',
    address: 'Rodovia MT-251, Km 42 - Zona Rural',
    description: 'Um verdadeiro santuário ecológico com 3 quedas d’água deslumbrantes e poços naturais de águas esmeralda. Trilha calçada e acessível, mirante panorâmico para os paredões da Chapada, quiosques sombreados e restaurante com gastronomia regional mato-grossense.',
    coverImage: 'https://images.unsplash.com/photo-1546548970-71785318a17b?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1546548970-71785318a17b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=1200&q=80'
    ],
    priceType: 'per_person',
    priceFull: 50,
    priceHalf: 25,
    halfPriceDescription: 'Crianças de 6 a 11 anos, estudantes com carteirinha válida e idosos acima de 60 anos. Crianças até 5 anos não pagam.',
    maxCapacity: 80,
    structure: [
      '3 Cachoeiras e Poços para Banho',
      'Restaurante Típico a La Carte',
      'Duchas e Vestiários Completos',
      'Estacionamento Privativo Gratuito',
      'Trilhas Autoguiadas Sinalizadas',
      'Salva-Vidas de Plantão',
      'Wi-Fi nas Áreas Comuns'
    ],
    rules: [
      'Proibido som automotivo e caixas portáteis',
      'Proibido entrada de garrafas e copos de vidro',
      'Obrigatório recolher todo lixo produzido',
      'Permitido animais de pequeno porte na coleira',
      'Horário de banho permitido até 17:30'
    ],
    importantInfo: 'Recomendamos o uso de calçados antiderrapantes e protetor solar biodegradável. Sinal de celular pode oscilar.',
    openingHours: 'Terça a Domingo e Feriados das 08:30 às 17:30',
    cancellationPolicy: 'Cancelamento gratuito até 24 horas antes da data marcada com reembolso integral via Pix.',
    whatsappNumber: '+55 66 99991-1334',
    rating: 4.94,
    reviewCount: 142,
    active: true,
    featured: true
  },
  {
    id: 'est-02',
    name: 'Rancho Sol do Manso',
    category: 'Ranchos',
    city: 'Lago do Manso',
    state: 'MT',
    address: 'Condomínio Náutico Ponta das Pedras, Lote 14',
    description: 'Rancho de alto padrão pé na água com acesso direto e privativo ao Lago do Manso. Deck náutico para lanchas e jet-skis, piscina de borda infinita com vista cinematográfica para o Morro do Chapéu, espaço gourmet climatizado com churrasqueira e 4 suítes luxuosas.',
    coverImage: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1200&q=80'
    ],
    priceType: 'full_day',
    dailyPrice: 1800,
    includedGuests: 15,
    extraPersonPrice: 90,
    maxCapacity: 25,
    structure: [
      'Piscina Borda Infinita com Hidromassagem',
      'Deck Privativo com Rampa para Embarcações',
      'Espaço Gourmet com Churrasqueira e Forno a Lenha',
      '4 Suítes Climatizadas (Smart TVs)',
      'Cozinha Completa Equipada',
      'Wi-Fi Fibra Óptica Starlink',
      'Caiaques e Stand Up Paddle inclusos'
    ],
    rules: [
      'Check-in às 14h / Check-out às 12h (ou Day Use 08h-19h)',
      'Som moderado permitido respeitando a vizinhança após 22h',
      'Proibido fumo no interior das suítes',
      'Animais permitidos na área externa'
    ],
    importantInfo: 'Check-in flexível sob consulta. Disponibilizamos contato de marinheiro e locação de lanchas caso desejado.',
    openingHours: 'Todos os dias mediante reserva prévia',
    cancellationPolicy: 'Cancelamento sem multas até 48 horas antes do check-in com devolução via Pix.',
    whatsappNumber: '+55 66 99991-1334',
    rating: 4.98,
    reviewCount: 89,
    active: true,
    featured: true
  },
  {
    id: 'est-03',
    name: 'Cabana Refúgio dos Ipês',
    category: 'Cabanas',
    city: 'Chapada dos Guimarães',
    state: 'MT',
    address: 'Estrada do Vale da Bênção, Km 06',
    description: 'Cabana A-frame em estilo nórdico imersa no cerrado florido. Equipada com banheira de hidromassagem aquecida ao ar livre, lareira ecológica interna, cama king-size com dossel e teto de vidro para observação do céu estrelado da Chapada.',
    coverImage: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1200&q=80'
    ],
    priceType: 'full_day',
    dailyPrice: 750,
    includedGuests: 2,
    extraPersonPrice: 150,
    maxCapacity: 4,
    structure: [
      'Ofurô / Hidromassagem Aquecida na Varanda',
      'Lareira Ecológica e Fogueira Externa',
      'Cozinha Compacta com Cafeteira Nespresso',
      'Teto de Vidro Panorâmico sobre a Cama',
      'Ar-Condicionado Quente/Frio',
      'Cesta de Café da Manhã Artesanal Inclusa',
      'Wi-Fi Rápido e Caixa de Som Bluetooth'
    ],
    rules: [
      'Ambiente exclusivo para casais ou pequenos grupos que buscam silêncio',
      'Proibido festas e eventos com som alto',
      'Não é permitido fumar dentro da cabana',
      'Pet friendly para cães de porte pequeno'
    ],
    importantInfo: 'Acesso fácil por estrada de chão bem conservada para qualquer tipo de veículo. Café da manhã entregue pontualmente às 08h.',
    openingHours: 'Check-in: 15h | Check-out: 12h',
    cancellationPolicy: 'Cancelamento até 24 horas antes do check-in com estorno Pix sem burocracia.',
    whatsappNumber: '+55 66 99991-1334',
    rating: 4.96,
    reviewCount: 76,
    active: true,
    featured: true
  },
  {
    id: 'est-04',
    name: 'Day Use Aquário Encantado & Rio Salobra',
    category: 'Day Use',
    city: 'Nobres / Bom Jardim',
    state: 'MT',
    address: 'Vila Roda D’Água, Km 12 - Distrito de Bom Jardim',
    description: 'Mergulhe em uma piscina natural de água azul-turquesa cristalina com mais de 6 metros de visibilidade e cardumes de piraputangas e dourados. Flutuação de 1 km pelas corredeiras do Rio Salobra com colete, máscara e snorkel inclusos.',
    coverImage: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1682687220063-4742bd7fd538?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
    ],
    priceType: 'per_person',
    priceFull: 130,
    priceHalf: 65,
    halfPriceDescription: 'Crianças de 5 a 10 anos pagam meia. Crianças até 4 anos acompanhadas dos pais não pagam.',
    maxCapacity: 60,
    structure: [
      'Equipamentos de Flutuação inclusos (Colete, Snorkel e Calçado)',
      'Guia de Ecoturismo Credenciado',
      'Restaurante com Comida Caseira no Fogão a Lenha',
      'Vestiários com Armários e Duchas',
      'Área de Descanso com Redários sob a Mata'
    ],
    rules: [
      'Proibido usar protetor solar ou repelente antes da flutuação (preservação ambiental)',
      'Obrigatório uso do colete salva-vidas durante todo o percurso',
      'Proibido tocar nas plantas aquáticas ou alimentar peixes'
    ],
    importantInfo: 'Almoço opcional pode ser reservado no local. Há fotos subaquáticas disponíveis com os guias.',
    openingHours: 'Diariamente das 08:00 às 16:30',
    cancellationPolicy: 'Cancelamento gratuito até 24h antes da data da reserva.',
    whatsappNumber: '+55 66 99991-1334',
    rating: 4.97,
    reviewCount: 215,
    active: true,
    featured: true
  },
  {
    id: 'est-05',
    name: 'Chácara Recanto Primavera',
    category: 'Chácaras',
    city: 'Cuiabá / Santo Antônio',
    state: 'MT',
    address: 'Rodovia Palmiro Paes de Barros, Km 18',
    description: 'Chácara espaçosa ideal para confraternizações familiares, aniversários e encontros de amigos. Amplo salão de festas coberto, campo de futebol society gramado, piscina adulto com toboágua, piscina infantil e quiosques com churrasqueiras individuais.',
    coverImage: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80'
    ],
    priceType: 'full_day',
    dailyPrice: 1200,
    includedGuests: 30,
    extraPersonPrice: 35,
    maxCapacity: 70,
    structure: [
      'Piscina Adulto com Cascata e Toboágua',
      'Piscina Infantil Segura',
      'Campo de Futebol Society Gramado com Traves',
      'Salão Coberto para 100 pessoas com Mesas e Cadeiras',
      'Freezers Verticais e Horizontais para Bebidas',
      'Churrasqueira Grande com Balcão de Granito',
      'Estacionamento Amplo para 30 Carros'
    ],
    rules: [
      'Horário de uso: 08:00 às 20:00 (Day Use)',
      'Som ao vivo permitido até 19:00',
      'Proibido garrafas de vidro na borda da piscina',
      'Entregar espaço com lixo ensacado'
    ],
    importantInfo: 'Possibilidade de pernoite sob contratação de taxa adicional.',
    openingHours: 'Sextas, Sábados, Domingos e Feriados das 08h às 20h',
    cancellationPolicy: 'Cancelamento grátis até 72 horas antes com devolução integral via Pix.',
    whatsappNumber: '+55 66 99991-1334',
    rating: 4.88,
    reviewCount: 64,
    active: true
  },
  {
    id: 'est-06',
    name: 'Camping & Ecoparque Mirante da Serra',
    category: 'Camping',
    city: 'Jaciara',
    state: 'MT',
    address: 'Estrada Parque Cachoeira da Fumaça, Km 08',
    description: 'Área de camping estruturada às margens do Rio Tenente Amaral, polo dos esportes de aventura no Centro-Oeste. Pontos de energia, banheiros quentes higienizados, quiosques com pias e churrasqueiras, além de ponto de partida para Rafting e Rapel na Cachoeira da Fumaça.',
    coverImage: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80'
    ],
    priceType: 'per_person',
    priceFull: 40,
    priceHalf: 20,
    halfPriceDescription: 'Crianças de 6 a 12 anos pagam meia. Até 5 anos é cortesia.',
    maxCapacity: 100,
    structure: [
      'Área Gramada e Arborizada para Barracas',
      'Pontos de Tomada 110V/220V em Toda a Área',
      'Bateria de Banheiros com Chuveiros Quentes',
      'Lanchonete com Bebidas Geladas e Lanches Rápidos',
      'Ponto de Apoio para Rafting e Boia-Cross',
      'Wi-Fi Comunitário'
    ],
    rules: [
      'Silêncio total após as 22h no camping',
      'Fogueiras apenas nos locais demarcados',
      'Obrigatório levar seus próprios cabos e extensões',
      'Animais bem-vindos se forem sociáveis'
    ],
    importantInfo: 'Aluguel de barracas e colchões infláveis sob agendamento prévio.',
    openingHours: 'Check-in das 08h às 21h | Check-out até 16h',
    cancellationPolicy: 'Cancelamento gratuito até 24 horas antes com estorno Pix.',
    whatsappNumber: '+55 66 99991-1334',
    rating: 4.89,
    reviewCount: 98,
    active: true
  },
  {
    id: 'est-07',
    name: 'Sítio Recanto dos Pássaros',
    category: 'Sítios',
    city: 'Poconé / Pantanal',
    state: 'MT',
    address: 'Estrada Parque Transpantaneira, Km 22',
    description: 'Imersão no coração do Pantanal mato-grossense com observação de aves, jacarés, capivaras e cervos. Passeio de barco ao pôr do sol, cavalgada ecológica pelas matas de galeria e comida pantaneira servida em fogão a lenha.',
    coverImage: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80'
    ],
    priceType: 'per_person',
    priceFull: 95,
    priceHalf: 47.50,
    halfPriceDescription: 'Crianças de 6 a 12 anos e moradores locais do Pantanal têm direito a meia-entrada.',
    maxCapacity: 45,
    structure: [
      'Trapiche para Observação e Pesca Esportiva',
      'Restaurante Pantaneiro com Quebra-Torto Tradicional',
      'Torre de Observação de Aves (Birdwatching)',
      'Passeios de Barco e Cavalo Opcionais',
      'Redário Sombreado em Pomar com Mangueiras Centenárias'
    ],
    rules: [
      'Proibido alimentar a fauna silvestre',
      'Proibido som alto em qualquer horário',
      'Obrigatório uso de colete nos passeios de barco'
    ],
    importantInfo: 'Trazer binóculos, roupas de cores neutras e repelente.',
    openingHours: 'Quarta a Domingo das 07:30 às 18:00',
    cancellationPolicy: 'Cancelamento sem taxa até 24 horas antes com Pix imediato.',
    whatsappNumber: '+55 66 99991-1334',
    rating: 4.93,
    reviewCount: 52,
    active: true
  },
  {
    id: 'est-08',
    name: 'Espaço Panorâmico Vista da Chapada',
    category: 'Espaços para eventos',
    city: 'Chapada dos Guimarães',
    state: 'MT',
    address: 'Rodovia MT-020, Mirante Alto do Céu',
    description: 'Espaço exclusivo para casamentos, celebrações, aniversários e workshops corporativos com vista 180° para as escarpas de arenito e o pôr do sol inesquecível de Chapada. Gramado impecável para cerimônias ao ar livre e salão envidraçado.',
    coverImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80'
    ],
    priceType: 'full_day',
    dailyPrice: 2500,
    includedGuests: 50,
    extraPersonPrice: 40,
    maxCapacity: 150,
    structure: [
      'Salão Envidraçado Climatizado com Iluminação Cênica',
      'Gramado Panorâmico com Altar Natural para Cerimônias',
      'Cozinha Industrial de Apoio para Buffets',
      'Suíte Exclusiva para Noivos / Organizadores',
      'Estacionamento Amplo Iluminado com Manobrista Opcional',
      'Gerador de Energia de Emergência 100kVA'
    ],
    rules: [
      'Contratação de buffet e cerimonial livre ou indicada',
      'Eventos noturnos até 03:00 da manhã',
      'Proibido fogos de artifício com estampido sonoro'
    ],
    importantInfo: 'Visitas técnicas para noivos e produtores podem ser agendadas previamente via WhatsApp.',
    openingHours: 'Agendamento e eventos personalizados',
    cancellationPolicy: 'Cancelamento com reembolso integral até 7 dias antes do evento.',
    whatsappNumber: '+55 66 99991-1334',
    rating: 5.0,
    reviewCount: 41,
    active: true
  }
];

export const INITIAL_RESERVATIONS = [
  {
    id: 'VIV-7429',
    establishmentId: 'est-01',
    establishmentName: 'Cachoeira Vale das Águas Cristalinas',
    establishmentCity: 'Chapada dos Guimarães',
    establishmentState: 'MT',
    establishmentCover: 'https://images.unsplash.com/photo-1546548970-71785318a17b?auto=format&fit=crop&w=600&q=80',
    customerName: 'Mariana Silveira Rodrigues',
    customerPhone: '66998841234',
    date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    totalGuests: 4,
    fullTickets: 2,
    halfTickets: 2,
    priceType: 'per_person' as const,
    breakdown: {
      priceType: 'per_person' as const,
      fullTickets: 2,
      fullPriceUnit: 50,
      fullTicketsTotal: 100,
      halfTickets: 2,
      halfPriceUnit: 25,
      halfTicketsTotal: 50,
      grandTotal: 150
    },
    totalAmount: 150,
    pixKey: '66998841234',
    pixKeyType: 'telefone' as const,
    pixName: 'Mariana Silveira Rodrigues',
    notes: 'Duas crianças de 8 e 10 anos.',
    status: 'Reserva confirmada' as const,
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'VIV-9182',
    establishmentId: 'est-03',
    establishmentName: 'Cabana Refúgio dos Ipês',
    establishmentCity: 'Chapada dos Guimarães',
    establishmentState: 'MT',
    establishmentCover: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=600&q=80',
    customerName: 'Lucas Ferreira Mendes',
    customerPhone: '65992334455',
    date: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    totalGuests: 2,
    fullTickets: 2,
    halfTickets: 0,
    priceType: 'full_day' as const,
    breakdown: {
      priceType: 'full_day' as const,
      fullTickets: 2,
      fullPriceUnit: 0,
      fullTicketsTotal: 0,
      halfTickets: 0,
      halfPriceUnit: 0,
      halfTicketsTotal: 0,
      baseDailyTotal: 750,
      extraGuestsCount: 0,
      extraGuestUnitPrice: 150,
      extraGuestsTotal: 0,
      grandTotal: 750
    },
    totalAmount: 750,
    pixKey: 'lucas.mendes@email.com',
    pixKeyType: 'email' as const,
    pixName: 'Lucas Ferreira Mendes',
    notes: 'Aniversário de casamento. Chegaremos às 16h.',
    status: 'Aguardando pagamento' as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];
