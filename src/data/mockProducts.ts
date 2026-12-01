import type {
  Product,
  ProductCategory,
  ProductImage,
  ProductSize,
  ProductSizeStock,
} from '../types/product';

/**
 * Catálogo simulado da marca ELLENGANTE (16 peças).
 *
 * REGRA ARQUITETURAL:
 * Nenhum componente ou página deve importar este arquivo diretamente.
 * Ele é consumido exclusivamente pela camada de serviços (`src/services/`)
 * quando `VITE_USE_MOCK=true`.
 */

export const MOCK_CATEGORIES: ProductCategory[] = [
  {
    slug: 'colecao-destaque',
    name: 'Coleção Destaque',
    description: 'Curadoria sazonal de alfaiataria leve e peças-chave da temporada ELLENGANTE.',
  },
  {
    slug: 'camisetas',
    name: 'Camisetas',
    description: 'Algodão pima, modelagens estruturadas e básicos elevados para o dia a dia.',
  },
  {
    slug: 'blusas',
    name: 'Blusas',
    description: 'Linhas limpas, malhas encorpadas e caimento editorial com toque macio.',
  },
  {
    slug: 'acessorios',
    name: 'Acessórios',
    description: 'Complementos minimalistas em couro, linho e metal escovado.',
  },
];

function buildImages(productId: string, name: string, urls: string[]): ProductImage[] {
  return urls.map((url, index) => ({
    id: `${productId}-img-${index + 1}`,
    productId,
    url,
    alt: `${name} — ângulo ${index + 1}`,
    sortOrder: index + 1,
  }));
}

function buildSizes(
  productId: string,
  stockMap: Record<ProductSize, number>,
): ProductSizeStock[] {
  const sizes: ProductSize[] = ['PP', 'P', 'M', 'G', 'GG'];
  return sizes.map((size) => ({
    id: `${productId}-size-${size}`,
    productId,
    size,
    stock: stockMap[size],
  }));
}

export const INITIAL_MOCK_PRODUCTS: Product[] = [
  // 1. Coleção Destaque — Variação Off-White (com desconto)
  {
    id: 'prod-001',
    sku: 'ELL-CD-001-OW',
    slug: 'blusa-ribana-essencial-off-white',
    name: 'Blusa Ribana Essencial Off-White',
    colorName: 'Off-White',
    colorHex: '#F3F1EC',
    categorySlug: 'colecao-destaque',
    categoryName: 'Coleção Destaque',
    description:
      'Modelagem ajustada ao corpo em malha canelada encorpada com decote minimalista. Pensada para transitar entre alfaiataria e produções descontraídas.',
    composition: '96% Algodão Orgânico, 4% Elastano • Gramatura 240g/m²',
    price: 189.9,
    originalPrice: 249.9,
    isFeatured: true,
    createdAt: '2026-11-28T10:00:00.000Z',
    images: buildImages('prod-001', 'Blusa Ribana Essencial Off-White', [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-001', { PP: 3, P: 5, M: 4, G: 2, GG: 0 }),
  },

  // 2. Coleção Destaque — Variação Preta (mesmo modelo, cor individual)
  {
    id: 'prod-002',
    sku: 'ELL-CD-001-PT',
    slug: 'blusa-ribana-essencial-preta',
    name: 'Blusa Ribana Essencial Preta',
    colorName: 'Preta',
    colorHex: '#18181B',
    categorySlug: 'colecao-destaque',
    categoryName: 'Coleção Destaque',
    description:
      'Versão em preto profundo da nossa blusa canelada de assinatura. Acabamento limpo nas costuras e elasticidade que mantém a estrutura após lavagens.',
    composition: '96% Algodão Orgânico, 4% Elastano • Gramatura 240g/m²',
    price: 219.9,
    originalPrice: null,
    isFeatured: true,
    createdAt: '2026-11-27T10:00:00.000Z',
    images: buildImages('prod-002', 'Blusa Ribana Essencial Preta', [
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-002', { PP: 2, P: 4, M: 6, G: 3, GG: 2 }),
  },

  // 3. Camisetas — Variação Branca (com desconto)
  {
    id: 'prod-003',
    sku: 'ELL-CM-002-BR',
    slug: 'camiseta-pima-minimalista-branca',
    name: 'Camiseta Pima Minimalista Branca',
    colorName: 'Branca',
    colorHex: '#FFFFFF',
    categorySlug: 'camisetas',
    categoryName: 'Camisetas',
    description:
      'Confeccionada em algodão pima peruano de fio longo, oferece toque sedoso e caimento reto impecável com gola careca reforçada.',
    composition: '100% Algodão Pima Peruano • Gramatura 190g/m²',
    price: 159.0,
    originalPrice: 199.0,
    isFeatured: true,
    createdAt: '2026-11-26T10:00:00.000Z',
    images: buildImages('prod-003', 'Camiseta Pima Minimalista Branca', [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-003', { PP: 4, P: 6, M: 5, G: 4, GG: 1 }),
  },

  // 4. Camisetas — Variação Grafite (apenas 1 tamanho restante: M)
  {
    id: 'prod-004',
    sku: 'ELL-CM-002-GR',
    slug: 'camiseta-pima-minimalista-grafite',
    name: 'Camiseta Pima Minimalista Grafite',
    colorName: 'Grafite',
    colorHex: '#3F3F46',
    categorySlug: 'camisetas',
    categoryName: 'Camisetas',
    description:
      'Nossa camiseta pima em tingimento grafite lavado. Últimas unidades disponíveis desta remessa de ateliê.',
    composition: '100% Algodão Pima Peruano • Gramatura 190g/m²',
    price: 179.0,
    originalPrice: 209.0,
    isFeatured: false,
    createdAt: '2026-11-25T10:00:00.000Z',
    images: buildImages('prod-004', 'Camiseta Pima Minimalista Grafite', [
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-004', { PP: 0, P: 0, M: 2, G: 0, GG: 0 }),
  },

  // 5. Camisetas — Variação Areia
  {
    id: 'prod-005',
    sku: 'ELL-CM-002-AR',
    slug: 'camiseta-pima-minimalista-areia',
    name: 'Camiseta Pima Minimalista Areia',
    colorName: 'Areia',
    colorHex: '#D6CFC2',
    categorySlug: 'camisetas',
    categoryName: 'Camisetas',
    description:
      'Tom neutro terroso inspirado em paletas arquitetônicas. Silhueta equilibrada com ombros suavemente deslocados.',
    composition: '100% Algodão Pima Peruano • Gramatura 190g/m²',
    price: 199.0,
    originalPrice: null,
    isFeatured: false,
    createdAt: '2026-11-24T10:00:00.000Z',
    images: buildImages('prod-005', 'Camiseta Pima Minimalista Areia', [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-005', { PP: 2, P: 3, M: 5, G: 3, GG: 2 }),
  },

  // 6. Blusas — Blusa Gola Alta Studio Preta (TOTALMENTE ESGOTADA)
  {
    id: 'prod-006',
    sku: 'ELL-BL-003-PT',
    slug: 'blusa-gola-alta-studio-preta',
    name: 'Blusa Gola Alta Studio Preta',
    colorName: 'Preta',
    colorHex: '#111111',
    categorySlug: 'blusas',
    categoryName: 'Blusas',
    description:
      'Segunda pele de tricô fino modal com gola alta estruturada e mangas alongadas. Peça-desejo da coleção de inverno.',
    composition: '85% Modal, 15% Poliamida',
    price: 269.0,
    originalPrice: null,
    isFeatured: true,
    createdAt: '2026-11-23T10:00:00.000Z',
    images: buildImages('prod-006', 'Blusa Gola Alta Studio Preta', [
      'https://images.unsplash.com/photo-1551803091-e20673f15770?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-006', { PP: 0, P: 0, M: 0, G: 0, GG: 0 }),
  },

  // 7. Blusas — Blusa Gola Alta Studio Cinza Mescla (com desconto)
  {
    id: 'prod-007',
    sku: 'ELL-BL-003-CZ',
    slug: 'blusa-gola-alta-studio-cinza-mescla',
    name: 'Blusa Gola Alta Studio Cinza Mescla',
    colorName: 'Cinza Mescla',
    colorHex: '#A1A1AA',
    categorySlug: 'blusas',
    categoryName: 'Blusas',
    description:
      'Tricô fino em cinza mescla suave com toque gelado e respirável. Ideal para sobreposições sob blazers ou uso isolado.',
    composition: '85% Modal, 15% Poliamida',
    price: 229.0,
    originalPrice: 279.0,
    isFeatured: false,
    createdAt: '2026-11-22T10:00:00.000Z',
    images: buildImages('prod-007', 'Blusa Gola Alta Studio Cinza Mescla', [
      'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-007', { PP: 1, P: 3, M: 4, G: 2, GG: 1 }),
  },

  // 8. Coleção Destaque — Camisa Linho Editorial Crua
  {
    id: 'prod-008',
    sku: 'ELL-CD-004-CR',
    slug: 'camisa-linho-editorial-crua',
    name: 'Camisa Linho Editorial Crua',
    colorName: 'Crua',
    colorHex: '#EAE4D7',
    categorySlug: 'colecao-destaque',
    categoryName: 'Coleção Destaque',
    description:
      'Camisa de corte amplo em linho puro pré-lavado, com vista oculta de botões de madrepérola e punhos largos.',
    composition: '100% Linho Europeu Certificado',
    price: 389.0,
    originalPrice: 459.0,
    isFeatured: true,
    createdAt: '2026-11-21T10:00:00.000Z',
    images: buildImages('prod-008', 'Camisa Linho Editorial Crua', [
      'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-008', { PP: 2, P: 4, M: 3, G: 2, GG: 1 }),
  },

  // 9. Coleção Destaque — Blazer Alfaiataria Fluido Preto (apenas 1 tamanho restante: P)
  {
    id: 'prod-009',
    sku: 'ELL-CD-005-PT',
    slug: 'blazer-alfaiataria-fluido-preto',
    name: 'Blazer Alfaiataria Fluido Preto',
    colorName: 'Preto',
    colorHex: '#111111',
    categorySlug: 'colecao-destaque',
    categoryName: 'Coleção Destaque',
    description:
      'Blazer de abotoamento simples com ombreira sutil, forro em viscose acetinada e caimento alongado. Produção limitada.',
    composition: '72% Viscose, 24% Poliamida, 4% Elastano',
    price: 589.0,
    originalPrice: null,
    isFeatured: true,
    createdAt: '2026-11-20T10:00:00.000Z',
    images: buildImages('prod-009', 'Blazer Alfaiataria Fluido Preto', [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-009', { PP: 0, P: 1, M: 0, G: 0, GG: 0 }),
  },

  // 10. Camisetas — Camiseta Oversized Atelier Branca
  {
    id: 'prod-010',
    sku: 'ELL-CM-006-BR',
    slug: 'camiseta-oversized-atelier-branca',
    name: 'Camiseta Oversized Atelier Branca',
    colorName: 'Branca',
    colorHex: '#FAFAFA',
    categorySlug: 'camisetas',
    categoryName: 'Camisetas',
    description:
      'Malha pesada de 260g/m² com caimento estruturado, mangas amplas e gola de ribana de 2,5cm que não deforma.',
    composition: '100% Algodão BCI • Gramatura 260g/m²',
    price: 219.0,
    originalPrice: null,
    isFeatured: false,
    createdAt: '2026-11-19T10:00:00.000Z',
    images: buildImages('prod-010', 'Camiseta Oversized Atelier Branca', [
      'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-010', { PP: 3, P: 4, M: 5, G: 5, GG: 3 }),
  },

  // 11. Camisetas — Camiseta Oversized Atelier Preta (com desconto)
  {
    id: 'prod-011',
    sku: 'ELL-CM-006-PT',
    slug: 'camiseta-oversized-atelier-preta',
    name: 'Camiseta Oversized Atelier Preta',
    colorName: 'Preta',
    colorHex: '#18181B',
    categorySlug: 'camisetas',
    categoryName: 'Camisetas',
    description:
      'A silhueta boxy signature da ELLENGANTE em preto fosco intenso. Malha densa com toque seco contemporâneo.',
    composition: '100% Algodão BCI • Gramatura 260g/m²',
    price: 189.0,
    originalPrice: 219.0,
    isFeatured: false,
    createdAt: '2026-11-18T10:00:00.000Z',
    images: buildImages('prod-011', 'Camiseta Oversized Atelier Preta', [
      'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1551803091-e20673f15770?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-011', { PP: 2, P: 5, M: 3, G: 4, GG: 2 }),
  },

  // 12. Blusas — Blusa Assimétrica Seda Vegetal Marfim
  {
    id: 'prod-012',
    sku: 'ELL-BL-007-MF',
    slug: 'blusa-assimetrica-seda-vegetal-marfim',
    name: 'Blusa Assimétrica Seda Vegetal Marfim',
    colorName: 'Marfim',
    colorHex: '#F5F0E6',
    categorySlug: 'blusas',
    categoryName: 'Blusas',
    description:
      'Decote ombro assimétrico sutil com drapeado natural e caimento fluido em cupro acetinado de origem vegetal.',
    composition: '100% Cupro (Seda Vegetal)',
    price: 329.0,
    originalPrice: 389.0,
    isFeatured: false,
    createdAt: '2026-11-17T10:00:00.000Z',
    images: buildImages('prod-012', 'Blusa Assimétrica Seda Vegetal Marfim', [
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-012', { PP: 1, P: 2, M: 3, G: 2, GG: 0 }),
  },

  // 13. Blusas — Blusa Manga Longa Segunda Pele Taupe (apenas 1 tamanho restante: G)
  {
    id: 'prod-013',
    sku: 'ELL-BL-008-TP',
    slug: 'blusa-manga-longa-segunda-pele-taupe',
    name: 'Blusa Manga Longa Segunda Pele Taupe',
    colorName: 'Taupe',
    colorHex: '#8E8276',
    categorySlug: 'blusas',
    categoryName: 'Blusas',
    description:
      'Transparência delicada em tule de poliamida ultrafina com costura francesa aparente nas mangas.',
    composition: '92% Poliamida, 8% Elastano',
    price: 169.0,
    originalPrice: null,
    isFeatured: false,
    createdAt: '2026-11-16T10:00:00.000Z',
    images: buildImages('prod-013', 'Blusa Manga Longa Segunda Pele Taupe', [
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-013', { PP: 0, P: 0, M: 0, G: 3, GG: 0 }),
  },

  // 14. Acessórios — Bolsa Tote Estruturada Couro Preta (com desconto)
  {
    id: 'prod-014',
    sku: 'ELL-AC-009-PT',
    slug: 'bolsa-tote-estruturada-couro-preta',
    name: 'Bolsa Tote Estruturada Couro Preta',
    colorName: 'Preta',
    colorHex: '#141414',
    categorySlug: 'acessorios',
    categoryName: 'Acessórios',
    description:
      'Bolsa arquitetônica com alças finas alongadas, compartimento interno para notebook de 14" e fecho magnético invisível.',
    composition: '100% Couro Bovino Liso • Forro em Algodão Cru',
    price: 499.0,
    originalPrice: 599.0,
    isFeatured: true,
    createdAt: '2026-11-15T10:00:00.000Z',
    images: buildImages('prod-014', 'Bolsa Tote Estruturada Couro Preta', [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-014', { PP: 0, P: 2, M: 4, G: 2, GG: 0 }),
  },

  // 15. Acessórios — Cinto Fivela Escultural Prata (TOTALMENTE ESGOTADO)
  {
    id: 'prod-015',
    sku: 'ELL-AC-010-PT',
    slug: 'cinto-fivela-escultural-preto',
    name: 'Cinto Fivela Escultural Preto',
    colorName: 'Preto / Prata',
    colorHex: '#18181B',
    categorySlug: 'acessorios',
    categoryName: 'Acessórios',
    description:
      'Tira estreita de couro italiano com fivela orgânica em metal banhado a prata fosca. Reposição prevista para o próximo mês.',
    composition: '100% Couro • Fivela em Zamac Escovado',
    price: 239.0,
    originalPrice: null,
    isFeatured: false,
    createdAt: '2026-11-14T10:00:00.000Z',
    images: buildImages('prod-015', 'Cinto Fivela Escultural Preto', [
      'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-015', { PP: 0, P: 0, M: 0, G: 0, GG: 0 }),
  },

  // 16. Acessórios — Boné Sarja Minimalista Off-White
  {
    id: 'prod-016',
    sku: 'ELL-AC-011-OW',
    slug: 'bone-sarja-minimalista-off-white',
    name: 'Boné Sarja Minimalista Off-White',
    colorName: 'Off-White',
    colorHex: '#EFECE6',
    categorySlug: 'acessorios',
    categoryName: 'Acessórios',
    description:
      'Copa desestruturada de seis gomos em sarja lavada de algodão pesado, bordado tonal discreto ELLENGANTE e fecho metálico.',
    composition: '100% Algodão Sarja Lavada',
    price: 149.0,
    originalPrice: 179.0,
    isFeatured: false,
    createdAt: '2026-11-13T10:00:00.000Z',
    images: buildImages('prod-016', 'Boné Sarja Minimalista Off-White', [
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1534215754734-18e55d13e346?auto=format&fit=crop&w=900&q=80',
    ]),
    sizes: buildSizes('prod-016', { PP: 2, P: 5, M: 6, G: 4, GG: 2 }),
  },
];
