import { INVENTORY_CATALOG_ITEMS } from './inventoryCatalogData.generated.js'
import type { SqlCatalogEntry } from './inventoryCatalogData.generated.js'

export type { SqlCatalogEntry }

export type PriceChannel =
  | 'precio_mall'
  | 'precio_menor'
  | 'precio_autoservicio'

export const DEFAULT_SUCURSAL_ID = '2894'
export const DEFAULT_CONTADO_PRICE_TYPE_ID = '4525'
export const IGNORED_WHOLESALE_PRICE_TYPE_ID = '4526'

export interface ControlFacilitoCategoryRaw {
  id?: number | string | null
  nombre?: string | null
  imagen?: string | null
  prioridad?: number | null
}

export interface ControlFacilitoSubcategoryRaw {
  id?: number | string | null
  nombre?: string | null
}

export interface ControlFacilitoPriceEntryRaw {
  id?: number | string | null
  id_tipo_precio?: number | string | null
  tipo_precio_id?: number | string | null
  id_lista?: number | string | null
  lista_id?: number | string | null
  id_precio?: number | string | null
  nombre?: string | null
  tipo?: string | null
  tipo_precio?: string | null
  lista?: string | null
  etiqueta?: string | null
  descripcion?: string | null
  id_sucursal?: number | string | null
  sucursal_id?: number | string | null
  sucursal?: string | number | null
  precio?: number | string | null
  monto?: number | string | null
  valor?: number | string | null
  precio_venta?: number | string | null
  precio_contado?: number | string | null
}

export interface ControlFacilitoUnitRaw {
  id?: number | string | null
  nombre?: string | null
  simbolo?: string | null
}

export interface ControlFacilitoChannelsRaw {
  tienda_virtual?: boolean | null
  prioridad_tienda?: number | null
  exclusivo_app?: boolean | null
  mostrar_restaurante?: boolean | null
}

export interface ControlFacilitoProductRaw {
  id?: number | string | null
  codigo?: string | null
  codigo_barras?: string | null
  nombre?: string | null
  descripcion?: string | null
  categoria?: ControlFacilitoCategoryRaw | null
  id_categoria?: number | string | null
  subcategoria?: string | ControlFacilitoSubcategoryRaw | null
  id_subcategoria?: number | string | null
  unidad?: ControlFacilitoUnitRaw | null
  id_sucursal?: number | string | null
  sucursal_id?: number | string | null
  costo?: number | string | null
  costo_unitario?: number | string | null
  costo_unit?: number | string | null
  precio_menor?: number | string | null
  precio_mayor?: number | string | null
  precio_mall?: number | string | null
  precio_autoservicio?: number | string | null
  precio_contado?: number | string | null
  precio_api?: number | string | null
  precio?: number | string | null
  precio_venta?: number | string | null
  precios?: ReadonlyArray<ControlFacilitoPriceEntryRaw> | Record<string, unknown> | null
  listas_precios?: ReadonlyArray<ControlFacilitoPriceEntryRaw> | Record<string, unknown> | null
  precios_sucursal?: ReadonlyArray<ControlFacilitoPriceEntryRaw> | Record<string, unknown> | null
  precios_venta?: ReadonlyArray<ControlFacilitoPriceEntryRaw> | Record<string, unknown> | null
  tipos_precio?: ReadonlyArray<ControlFacilitoPriceEntryRaw> | Record<string, unknown> | null
  inventariable?: boolean | null
  cantidad?: number | string | null
  cantidad_minima?: number | string | null
  cantidad_por_defecto?: number | string | null
  unidades_por_paquete?: number | string | null
  marca?: string | null
  modelo?: string | null
  origen?: string | null
  color?: string | null
  tamano?: string | null
  fecha_vencimiento?: string | null
  vencimiento?: string | null
  fechaVencimiento?: string | null
  fotos?: ReadonlyArray<string | null | undefined> | null
  url_externa?: string | null
  foto?: string | null
  imagen?: string | null
  canales?: ControlFacilitoChannelsRaw | null
  es_variante?: boolean | string | null
  id_agrupador?: number | string | null
  id_tipo?: number | string | null
  facturacion?: {
    codigo_sin?: string | null
    codigo_actividad?: string | null
    unidad_sunat?: string | null
    afectacion_igv?: string | null
  } | null
  codigo_oem?: string | null
  codigo_fabricante?: string | null
  registrado?: string | null
  stock?: number | string | null
  stock_disponible?: number | string | null
  requiere_receta?: boolean | null
  producto_controlado?: boolean | null
  controlado?: boolean | null
}

export interface ControlFacilitoInventoryRaw {
  id_producto?: number | string | null
  producto_id?: number | string | null
  id?: number | string | null
  codigo?: string | null
  id_almacen?: number | string | null
  almacen_id?: number | string | null
  disponible?: number | string | null
  cantidad?: number | string | null
  stock?: number | string | null
}

export interface ControlFacilitoPagination {
  limite?: number
  siguiente?: string | null
  hay_mas?: boolean
}

export interface ControlFacilitoPaginatedResponse<T> {
  datos?: T[]
  paginacion?: ControlFacilitoPagination
}

export interface MappedCategory {
  id: string
  name: string
  shortName: string
  description: string
  image: string
}

export interface MappedProduct {
  id: string
  slug: string
  code?: string
  barcode?: string
  name: string
  activeIngredient: string
  category: string
  brand?: string
  subcategory?: string
  subcategoryId?: string
  model?: string
  expirationDate?: string
  trackInventory?: boolean
  laboratory: string
  presentation: string
  unit?: string
  price: number
  originalPrice?: number
  stock: number
  requiresPrescription: boolean
  featured: boolean
  rating: number
  reviewCount: number
  shortDescription: string
  description: string
  usageIndications: string
  precautions: string
  image: string
}

export interface ResolvePricingOptions {
  preferredChannel?: PriceChannel
  sucursalId?: string
  priceTypeId?: string
  sqlFallbackPrice?: number
}

export interface ResolvedPricing {
  price: number
  originalPrice?: number
  source: string
}

const VALID_PRICE_CHANNELS: ReadonlySet<string> = new Set<PriceChannel>([
  'precio_mall',
  'precio_menor',
  'precio_autoservicio',
])

const PRICE_LIST_KEYS = [
  'precios',
  'listas_precios',
  'precios_sucursal',
  'precios_venta',
  'tipos_precio',
] as const

const FALLBACK_IMAGES: Record<string, string> = {
  medicamentos: '/images/cat-medicamentos.jpg',
  vitaminas: '/images/cat-vitaminas.jpg',
  'cuidado-personal': '/images/cat-cuidado-personal.jpg',
  'mama-y-bebe': '/images/cat-mama-bebe.jpg',
  nutricion: '/images/cat-nutricion.jpg',
  'primeros-auxilios': '/images/cat-primeros-auxilios.jpg',
}

export const CANONICAL_PHARMA_CATEGORIES: ReadonlyArray<MappedCategory> = [
  {
    id: 'medicamentos',
    name: 'Medicamentos',
    shortName: 'Medicamentos',
    description:
      'Analgésicos, antiinflamatorios y tratamientos de confianza para tu hogar.',
    image: '/images/cat-medicamentos.jpg',
  },
  {
    id: 'vitaminas',
    name: 'Vitaminas y Defensas',
    shortName: 'Vitaminas',
    description:
      'Suplementos diarios para energía, inmunidad y vitalidad familiar.',
    image: '/images/cat-vitaminas.jpg',
  },
  {
    id: 'cuidado-personal',
    name: 'Cuidado Personal',
    shortName: 'Cuidado Personal',
    description:
      'Dermocosmética, fotoprotección e hidratación clínica diaria.',
    image: '/images/cat-cuidado-personal.jpg',
  },
  {
    id: 'mama-y-bebe',
    name: 'Mamá y Bebé',
    shortName: 'Mamá y Bebé',
    description:
      'Pañales, termómetros y cuidado delicado para los más pequeños.',
    image: '/images/cat-mama-bebe.jpg',
  },
  {
    id: 'nutricion',
    name: 'Nutrición y Bienestar',
    shortName: 'Nutrición',
    description:
      'Proteínas, colágeno y fórmulas equilibradas para tu día a día.',
    image: '/images/cat-nutricion.jpg',
  },
  {
    id: 'primeros-auxilios',
    name: 'Primeros Auxilios',
    shortName: 'Primeros Auxilios',
    description: 'Suero oral, vendas, gasas e insumos esenciales de botiquín.',
    image: '/images/cat-primeros-auxilios.jpg',
  },
]

const CANONICAL_CATEGORY_MAP = new Map<string, MappedCategory>(
  CANONICAL_PHARMA_CATEGORIES.map((category) => [category.id, category]),
)

const GENERIC_POS_CATEGORY_IDS: ReadonlySet<string> = new Set([
  'medicamentos',
  'otros',
  'unidad',
  'general',
  'sin-categoria',
  'varios',
])

const IGNORED_EMPTY_POS_CATEGORY_IDS: ReadonlySet<string> = new Set([
  'unidad',
  'otros',
  'sin-categoria',
])

const STRONG_MEDICATION_PATTERN =
  /diclofenac|clofenac|ketorolac|ibuprofen|paracetamol|acetaminofen|amoxicilin|azitromicin|ciprofloxac|cefixim|ceftriaxon|betametason|dexametason|prednison|tadalafil|sildenafil|losartan|enalapril|amlodipin|atorvastatin|metformin|omeprazol|esomeprazol|pantoprazol|ranitidin|salbutamol|loratadin|cetirizin|clorfenamin|fluconazol|metronidazol|albendazol|ivermectin|tramadol|clonazepam|alprazolam|sertralin|fluoxetin|tamsulosin|ambroxol|dextrometorf|antigripal|antibiotico|corticoesteroide|antiinflamatorio|antihipertensivo/

const FIRST_AID_TEXT_PATTERN =
  /\bgasa\b|\bvenda\b|\bvendaje\b|\balgodon\b|\bcurita|\baposito\b|\besparadrapo\b|\bmicropore\b|\btranspore\b|\bjeringa|\baguja\b|\bcateter\b|\bbranula\b|\bvenoclisis\b|\bguante|\bbarbijo\b|\bmascarilla\b|\btapaboca|\btermometro\b|\btensiometro\b|\boximetro\b|\bnebulizador\b|\bglucometro\b|\blanceta\b|\btira reactiva\b|\btiras reactivas\b|\bbotiquin\b|\balcohol\b|\bagua oxigenada\b|\bpovidona\b|\byodo\b|\bmerthiolate\b|\bclorhexidina\b|\bsuero fisiologico\b|\bsolucion salina\b|\bbajalengua\b|\bsonda\b|\bcondon|\bpreservativo\b|\bprueba de embarazo\b|\btest de embarazo\b|\bevatest\b|\bfaja\b|\brodillera\b|\btobillera\b|\bmunequera\b|\bcollarin\b|\bparche poroso\b/

const FIRST_AID_BRAND_PATTERN =
  /\bnipro\b|\bomron\b|\b3m\b|\bnexcare\b|\bcuritas\b|\baccu-?chek\b|\bfreestyle\b|\bdurex\b|\bprime\b/

const BABY_TEXT_PATTERN =
  /\bpanal|\bbiberon|\bmamadera\b|\bchupon\b|\bchupete\b|\btetina\b|\bformula infantil\b|\bleche infantil\b|\bmaternidad\b|\blactancia\b|\bextractor de leche\b|\bprotector mamario\b|\btoallita humeda|\btoallitas humedas|\bpanito humedo|\bpanitos humedos|\bescaldadura\b|\bhipoglos\b|\bbepanthen\b|\bdesitin\b|\bbebe|\bbaby\b|\brecien nacido\b|\blactante\b|\bpediasure\b|\benfamil\b|\bsimilac\b|\bnan\s/

const BABY_BRAND_PATTERN =
  /\bhuggies\b|\bpampers\b|\bbabysec\b|\bninet\b|\bjohnsons?\b|\bavent\b|\bchicco\b|\bmustela\b|\bnuk\b|\bpigeon\b/

const BABY_PEDIATRIC_FALLBACK_PATTERN =
  /\binfantil\b|\bjunior\b|\bpediatric|\bkids\b/

const PERSONAL_CARE_TEXT_PATTERN =
  /\bshampoo\b|\bchampu\b|\bacondicionador\b|\bjabon|\bgel de bano\b|\bgel de ducha\b|\bcrema facial\b|\bcrema corporal\b|\bcrema hidratante\b|\blocion corporal\b|\bprotector solar\b|\bbloqueador solar\b|\bfotoprotector\b|\bfps\b|\bspf\b|\bpasta dental\b|\bcrema dental\b|\bdentifrico\b|\bcepillo dental\b|\bcepillo de dientes\b|\bhilo dental\b|\bseda dental\b|\benjuague bucal\b|\bcolutorio\b|\bdesodorante\b|\bantitranspirante\b|\btalco\b|\bperfume\b|\bcolonia\b|\bagua micelar\b|\blimpiador facial\b|\bexfoliante\b|\bserum facial\b|\bcontorno de ojos\b|\bbalsamo labial\b|\bmanteca de cacao\b|\btoalla higienica|\btoallas higienicas|\btoalla sanitaria|\bprotector diario\b|\btampon|\brastrillo\b|\bafeitadora\b|\bespuma de afeitar\b|\brepelente\b|\btinte\b|\besmalte\b|\bquitaesmalte\b|\bhisopo|\bcotonete|\banticaspa\b|\bdermolimpiador\b|\bemoliente\b|\bhumectante\b|\bpiel seca\b|\bmanchas faciales\b|\barrugas\b/

const PERSONAL_CARE_BRAND_PATTERN =
  /\bdoctor dent\b|\bdr\.? dent\b|\bcolgate\b|\boral[- ]?b\b|\bsensodyne\b|\blisterine\b|\bpepsodent\b|\bponds\b|\bnivea\b|\beucerin\b|\bdove\b|\bla roche\b|\bbioderma\b|\bisdin\b|\bcetaphil\b|\bcerave\b|\bgarnier\b|\bpantene\b|\bhead & shoulders\b|\bsedal\b|\brexona\b|\baxe\b|\bgillette\b|\bvenus\b|\bkotex\b|\bnosotras\b|\balways\b|\bcarefree\b|\bneutrogena\b|\bvichy\b|\bavene\b|\buriage\b|\bsesderma\b|\bheliocare\b|\bvaseline\b|\blubriderm\b|\bcicatricure\b|\basepxia\b|\btio nacho\b/

const NUTRITION_TEXT_PATTERN =
  /\bproteina|\bwhey\b|\bcolageno\b|\bcreatina\b|\baminoacido|\bbcaa\b|\bglutamina\b|\bbatido\b|\bsuero oral\b|\brehidratacion\b|\belectrolito|\bpedialyte\b|\bhidraplus\b|\bsales de rehidratacion\b|\bfibra\b|\bpsyllium\b|\bchia\b|\blinaza\b|\bstevia\b|\bedulcorante\b|\bendulzante\b|\bmiel\b|\bpropoleo\b|\bjalea real\b|\bte verde\b|\binfusion\b|\bensure\b|\bglucerna\b|\benterex\b|\bsustagen\b|\bfresubin\b|\bnutren\b|\bprobiotico|\bprebiotico|\blactobacil|\benterogermina\b|\bfloratil\b|\bbagovital\b|\blevadura de cerveza\b|\bespirulina\b|\bspirulina\b|\bclorofila\b|\bmaca\b|\bginseng\b|\bvaleriana\b|\bpasiflora\b|\bmelatonina\b|\btriptofano\b|\bomega[- ]?3\b|\baceite de pescado\b|\bglucosamin|\bcondroitin|\bcurcuma\b|\bresveratrol\b|\bcoenzima q10\b|\blecitina\b/

const NUTRITION_BRAND_PATTERN =
  /\bensure\b|\bglucerna\b|\bla justicia\b|\bnatures? bounty\b|\bnow foods\b|\bsolgar\b|\bgnc\b|\bmason natural\b/

const VITAMINS_TEXT_PATTERN =
  /\bvitamina|\bmultivitamin|\bpolivitamin|\bcomplejo b\b|\bneurobion\b|\bbedoyecta\b|\bb12\b|\bb6\b|\bacido folico\b|\bfolato\b|\bzinc\b|\bmagnesio\b|\bcalcio\b|\bhierro\b|\bferroso\b|\bselenio\b|\bpotasio\b|\bdefensas\b|\binmune\b|\binmunidad\b|\bredoxon\b|\bberocca\b|\bsupradyn\b|\bcentrum\b|\bpharmaton\b|\bdayamineral\b|\bvigantol\b|\bcolecalciferol\b|\bbiotina\b|\bantioxidante\b|\benergizante\b|\bvitalidad\b|\bcalcibon\b|\bosteocare\b|\bferrum\b|\bmaltofer\b/

export function inferPharmacyCategory(
  raw: ControlFacilitoProductRaw,
  descriptionOverride?: string,
): string {
  const subName =
    typeof raw.subcategoria === 'string'
      ? raw.subcategoria
      : raw.subcategoria?.nombre ?? ''
  const combinedText = stripAccents(
    [
      raw.nombre ?? '',
      descriptionOverride || raw.descripcion || '',
      raw.marca ?? '',
      raw.modelo ?? '',
      subName,
    ].join(' '),
  ).toLowerCase()
  const brandText = stripAccents(raw.marca ?? '').toLowerCase()
  const isStrongMedication = STRONG_MEDICATION_PATTERN.test(combinedText)

  if (
    FIRST_AID_TEXT_PATTERN.test(combinedText) ||
    FIRST_AID_BRAND_PATTERN.test(brandText)
  ) {
    return 'primeros-auxilios'
  }

  if (
    BABY_TEXT_PATTERN.test(combinedText) ||
    BABY_BRAND_PATTERN.test(brandText) ||
    (!isStrongMedication && BABY_PEDIATRIC_FALLBACK_PATTERN.test(combinedText))
  ) {
    return 'mama-y-bebe'
  }

  if (
    PERSONAL_CARE_TEXT_PATTERN.test(combinedText) ||
    PERSONAL_CARE_BRAND_PATTERN.test(brandText)
  ) {
    return 'cuidado-personal'
  }

  if (
    !isStrongMedication &&
    (NUTRITION_TEXT_PATTERN.test(combinedText) ||
      NUTRITION_BRAND_PATTERN.test(brandText))
  ) {
    return 'nutricion'
  }

  if (!isStrongMedication && VITAMINS_TEXT_PATTERN.test(combinedText)) {
    return 'vitaminas'
  }

  return 'medicamentos'
}

function stripAccents(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function slugify(value: string): string {
  return stripAccents(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function cleanOptionalText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed || trimmed === '0') return undefined
  return trimmed
}

function cleanExpirationDate(value: unknown): string | undefined {
  const cleaned = cleanOptionalText(value)
  if (!cleaned || cleaned.startsWith('0000-00-00')) return undefined
  return cleaned
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const trimmed = value.trim().replace(',', '.')
    if (!trimmed) return null
    const parsed = Number(trimmed)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

export function parsePriceNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }
  if (typeof value !== 'string') {
    return null
  }

  let cleaned = value
    .trim()
    .replace(/^(?:bs\.?|bob|\$)\s*/i, '')
    .replace(/\s+/g, '')

  if (!cleaned || !/^-?[\d.,]+$/.test(cleaned)) {
    return null
  }

  const hasComma = cleaned.includes(',')
  const hasDot = cleaned.includes('.')

  if (hasComma && hasDot) {
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      cleaned = cleaned.replaceAll('.', '').replace(',', '.')
    } else {
      cleaned = cleaned.replaceAll(',', '')
    }
  } else if (hasComma) {
    const commaCount = (cleaned.match(/,/g) ?? []).length
    if (commaCount === 1 || /,\d{1,2}$/.test(cleaned)) {
      const lastComma = cleaned.lastIndexOf(',')
      cleaned = `${cleaned.slice(0, lastComma).replaceAll(',', '')}.${cleaned.slice(lastComma + 1)}`
    } else {
      cleaned = cleaned.replaceAll(',', '')
    }
  }

  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : null
}

function toPositivePrice(value: unknown): number | null {
  const parsed = parsePriceNumber(value)
  if (parsed === null || parsed <= 0) return null
  return parsed
}

function sanitizeHttpUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return undefined
}

function formatReadableName(rawName: string): string {
  const trimmed = rawName.trim()
  if (!trimmed) return ''
  // Si viene todo en MAYÚSCULAS desde el POS, convertir a tipo título legible
  const lettersOnly = trimmed.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '')
  if (lettersOnly.length > 3 && lettersOnly === lettersOnly.toUpperCase()) {
    return trimmed
      .toLowerCase()
      .replace(/(^|\s|-)([a-záéíóúüñ])/g, (_match, prefix: string, ch: string) => {
        return `${prefix}${ch.toUpperCase()}`
      })
  }
  if (trimmed === trimmed.toLowerCase()) {
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
  }
  return trimmed
}

function truncateText(text: string, maxLength: number): string {
  const cleaned = text.trim().replace(/\s+/g, ' ')
  if (cleaned.length <= maxLength) return cleaned
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`
}

export function normalizeCategoryId(
  nameOrSlug?: string | null,
  rawId?: string | number | null,
): string {
  const slug = nameOrSlug ? slugify(nameOrSlug) : ''
  if (slug) {
    if (
      slug.includes('medicamento') ||
      slug.includes('analgesico') ||
      slug.includes('antibiotico') ||
      slug.includes('respiratorio')
    ) {
      return 'medicamentos'
    }
    if (slug.includes('vitamina') || slug.includes('defensa')) {
      return 'vitaminas'
    }
    if (
      slug.includes('cuidado-personal') ||
      slug.includes('dermo') ||
      slug.includes('higiene') ||
      slug.includes('cosmetic')
    ) {
      return 'cuidado-personal'
    }
    if (
      slug.includes('mama') ||
      slug.includes('bebe') ||
      slug.includes('pediatr') ||
      slug.includes('infantil')
    ) {
      return 'mama-y-bebe'
    }
    if (
      slug.includes('nutricion') ||
      slug.includes('suplemento') ||
      slug.includes('bienestar')
    ) {
      return 'nutricion'
    }
    if (
      slug.includes('primeros-auxilios') ||
      slug.includes('botiquin') ||
      slug.includes('curacion')
    ) {
      return 'primeros-auxilios'
    }
    return slug
  }

  if (rawId !== undefined && rawId !== null && String(rawId).trim()) {
    return `categoria-${slugify(String(rawId)) || String(rawId).trim()}`
  }

  return 'medicamentos'
}

export function getFallbackCategoryImage(categoryId: string): string {
  return FALLBACK_IMAGES[categoryId] ?? '/images/cat-medicamentos.jpg'
}

function buildShortCategoryName(name: string, id: string): string {
  if (id === 'vitaminas') return 'Vitaminas'
  if (id === 'nutricion') return 'Nutrición'
  const words = name.trim().split(/\s+/)
  if (words.length <= 2) return name
  return truncateText(name, 20)
}

export function mapControlFacilitoCategory(
  raw: ControlFacilitoCategoryRaw,
): MappedCategory | null {
  const rawName = typeof raw.nombre === 'string' ? raw.nombre.trim() : ''
  if (!rawName && (raw.id === undefined || raw.id === null)) return null

  const id = normalizeCategoryId(rawName, raw.id)
  const name = rawName ? formatReadableName(rawName) : `Categoría ${raw.id}`
  const image = sanitizeHttpUrl(raw.imagen) ?? getFallbackCategoryImage(id)

  return {
    id,
    name,
    shortName: buildShortCategoryName(name, id),
    description: `Productos de ${name.toLowerCase()} disponibles en Pharma-Wasi.`,
    image,
  }
}

export function buildStockMap(
  inventoryRows: ReadonlyArray<ControlFacilitoInventoryRaw>,
  almacenId?: string,
): Map<string, number> {
  const targetWarehouse = almacenId?.trim() || ''
  const stockMap = new Map<string, number>()

  for (const row of inventoryRows) {
    if (targetWarehouse) {
      const rowWarehouse = row.id_almacen ?? row.almacen_id
      if (rowWarehouse === undefined || rowWarehouse === null) continue
      if (String(rowWarehouse).trim() !== targetWarehouse) continue
    }

    const rawProductId = row.id_producto ?? row.producto_id ?? row.id
    if (rawProductId === undefined || rawProductId === null) continue
    const key = String(rawProductId).trim()
    if (!key) continue

    const qty =
      toFiniteNumber(row.disponible) ??
      toFiniteNumber(row.cantidad) ??
      toFiniteNumber(row.stock) ??
      0

    const safeQty = Math.max(0, qty)
    stockMap.set(key, (stockMap.get(key) ?? 0) + safeQty)
  }

  return stockMap
}

function resolvePriceChannel(rawChannel?: string): PriceChannel {
  const normalized = rawChannel?.trim() || ''
  if (VALID_PRICE_CHANNELS.has(normalized)) {
    return normalized as PriceChannel
  }
  return 'precio_menor'
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function hasDelimitedToken(text: string, token: string): boolean {
  if (!token) return false
  return new RegExp(`(?:^|\\D)${escapeRegExp(token)}(?:\\D|$)`).test(text)
}

function getPriceEntryTypeId(entry: ControlFacilitoPriceEntryRaw): string {
  const rawId =
    entry.id_tipo_precio ??
    entry.tipo_precio_id ??
    entry.id_lista ??
    entry.lista_id ??
    entry.id_precio ??
    entry.id
  if (rawId === undefined || rawId === null) return ''
  return String(rawId).trim()
}

function getPriceEntryLabel(entry: ControlFacilitoPriceEntryRaw): string {
  const rawLabel =
    entry.nombre ??
    entry.tipo ??
    entry.tipo_precio ??
    entry.lista ??
    entry.etiqueta ??
    entry.descripcion ??
    ''
  return typeof rawLabel === 'string' ? stripAccents(rawLabel).toLowerCase() : ''
}

function isWholesaleEntry(entry: ControlFacilitoPriceEntryRaw): boolean {
  return (
    getPriceEntryTypeId(entry) === IGNORED_WHOLESALE_PRICE_TYPE_ID ||
    getPriceEntryLabel(entry).includes('mayor')
  )
}

function getPriceEntryAmount(entry: ControlFacilitoPriceEntryRaw): number | null {
  return (
    toPositivePrice(entry.precio_contado) ??
    toPositivePrice(entry.precio_venta) ??
    toPositivePrice(entry.precio) ??
    toPositivePrice(entry.monto) ??
    toPositivePrice(entry.valor)
  )
}

function entryMatchesBranch(
  entry: ControlFacilitoPriceEntryRaw,
  targetBranch: string,
): boolean {
  const rawBranch = entry.id_sucursal ?? entry.sucursal_id ?? entry.sucursal
  if (rawBranch === undefined || rawBranch === null) return false
  return String(rawBranch).trim() === targetBranch
}

function extractAmountFromUnknownLeaf(value: unknown): number | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const entry = value as ControlFacilitoPriceEntryRaw
    if (isWholesaleEntry(entry)) return null
    return getPriceEntryAmount(entry)
  }
  return toPositivePrice(value)
}

function extractContadoFromObjectMap(
  obj: Record<string, unknown>,
  targetBranch: string,
  targetPriceTypeId: string,
  sourcePrefix: string,
): ResolvedPricing | null {
  // Si viene anidado por id de sucursal: { "2894": { "4525": "38,50", "4526": "30,00" } }
  const branchNode = obj[targetBranch]
  if (branchNode && typeof branchNode === 'object' && !Array.isArray(branchNode)) {
    const nested = extractContadoFromObjectMap(
      branchNode as Record<string, unknown>,
      targetBranch,
      targetPriceTypeId,
      `${sourcePrefix}:sucursal:${targetBranch}`,
    )
    if (nested) return nested
  }

  // Coincidencia exacta por id_tipo_precio ("4525")
  if (
    targetPriceTypeId &&
    targetPriceTypeId !== IGNORED_WHOLESALE_PRICE_TYPE_ID &&
    Object.hasOwn(obj, targetPriceTypeId)
  ) {
    const amount = extractAmountFromUnknownLeaf(obj[targetPriceTypeId])
    if (amount !== null) {
      return { price: amount, source: `${sourcePrefix}:tipo:${targetPriceTypeId}` }
    }
  }

  // Coincidencia por etiqueta "contado" (excluyendo siempre "mayor", "costo" y "4526")
  for (const [key, val] of Object.entries(obj)) {
    const normalizedKey = stripAccents(key).toLowerCase()
    if (
      normalizedKey.includes('costo') ||
      normalizedKey.includes('mayor') ||
      hasDelimitedToken(normalizedKey, IGNORED_WHOLESALE_PRICE_TYPE_ID)
    ) {
      continue
    }

    const matchesTypeToken = hasDelimitedToken(normalizedKey, targetPriceTypeId)
    if (!matchesTypeToken && !normalizedKey.includes('contado')) continue

    const amount = extractAmountFromUnknownLeaf(val)
    if (amount !== null) {
      return {
        price: amount,
        source: `${sourcePrefix}:contado`,
      }
    }
  }

  return null
}

function extractContadoFromFlatKeys(
  raw: ControlFacilitoProductRaw,
  targetBranch: string,
  targetPriceTypeId: string,
): ResolvedPricing | null {
  let typeOnlyMatch: ResolvedPricing | null = null
  let contadoLabelMatch: ResolvedPricing | null = null

  for (const [key, value] of Object.entries(
    raw as unknown as Record<string, unknown>,
  )) {
    const normalizedKey = stripAccents(key).toLowerCase()
    if (
      normalizedKey === 'precio_contado' ||
      normalizedKey === 'precio_venta' ||
      normalizedKey === 'precio_api' ||
      normalizedKey === 'precio_menor' ||
      normalizedKey === 'precio_mall' ||
      normalizedKey === 'precio_autoservicio' ||
      normalizedKey === 'precio'
    ) {
      continue
    }

    if (
      normalizedKey.includes('costo') ||
      normalizedKey.includes('mayor') ||
      hasDelimitedToken(normalizedKey, IGNORED_WHOLESALE_PRICE_TYPE_ID)
    ) {
      continue
    }

    const looksLikePriceKey =
      normalizedKey.includes('precio') || normalizedKey.includes('contado')
    if (!looksLikePriceKey) continue

    const hasBranch = hasDelimitedToken(normalizedKey, targetBranch)
    const hasTypeId = hasDelimitedToken(normalizedKey, targetPriceTypeId)
    const hasContado = normalizedKey.includes('contado')
    if (!hasTypeId && !hasContado) continue

    const amount = toPositivePrice(value)
    if (amount === null) continue

    if (hasBranch && hasTypeId) {
      return {
        price: amount,
        source: `flat:sucursal:${targetBranch}:tipo:${targetPriceTypeId}`,
      }
    }
    if (hasBranch && hasContado) {
      return {
        price: amount,
        source: `flat:sucursal:${targetBranch}:contado`,
      }
    }
    if (hasTypeId && !typeOnlyMatch) {
      typeOnlyMatch = { price: amount, source: `flat:tipo:${targetPriceTypeId}` }
    } else if (hasContado && !contadoLabelMatch) {
      contadoLabelMatch = { price: amount, source: 'flat:contado' }
    }
  }

  return typeOnlyMatch ?? contadoLabelMatch
}

/**
 * Resuelve el precio público de venta priorizando exclusivamente "Contado"
 * (sucursal 2894 - Sucursal central, tipo de precio 4525) y descartando siempre
 * "Por Mayor" (4526), `precio_mayor`, ceros, vacíos y costos (`costo`/`costo_unitario`/`costo_unit`).
 */
export function resolvePricing(
  raw: ControlFacilitoProductRaw,
  options: ResolvePricingOptions = {},
): ResolvedPricing {
  const preferredChannel = options.preferredChannel ?? 'precio_menor'
  const targetBranch = options.sucursalId?.trim() || DEFAULT_SUCURSAL_ID
  const targetPriceTypeId =
    options.priceTypeId?.trim() || DEFAULT_CONTADO_PRICE_TYPE_ID

  // Regla 1: Buscar tipo 4525 / "Contado" en listas o diccionarios de precios
  let bestArrayCandidate: { rank: number; result: ResolvedPricing } | null = null

  for (const listKey of PRICE_LIST_KEYS) {
    const list = raw[listKey]
    if (!list) continue

    if (Array.isArray(list)) {
      for (const entry of list) {
        if (!entry || typeof entry !== 'object') continue
        if (isWholesaleEntry(entry)) continue

        const entryTypeId = getPriceEntryTypeId(entry)
        const matchesTypeId =
          Boolean(targetPriceTypeId) && entryTypeId === targetPriceTypeId
        const matchesContadoLabel = getPriceEntryLabel(entry).includes('contado')
        if (!matchesTypeId && !matchesContadoLabel) continue

        const amount = getPriceEntryAmount(entry)
        if (amount === null) continue

        const matchesBranch =
          Boolean(targetBranch) && entryMatchesBranch(entry, targetBranch)

        if (matchesBranch && matchesTypeId) {
          return {
            price: amount,
            source: `${listKey}:sucursal:${targetBranch}:tipo:${targetPriceTypeId}`,
          }
        }

        const rank =
          matchesBranch && matchesContadoLabel
            ? 2
            : matchesTypeId
              ? 3
              : 4

        if (!bestArrayCandidate || rank < bestArrayCandidate.rank) {
          const source =
            rank === 2
              ? `${listKey}:sucursal:${targetBranch}:contado`
              : rank === 3
                ? `${listKey}:tipo:${targetPriceTypeId}`
                : `${listKey}:contado`
          bestArrayCandidate = { rank, result: { price: amount, source } }
        }
      }
    } else if (typeof list === 'object') {
      const objectMatch = extractContadoFromObjectMap(
        list as Record<string, unknown>,
        targetBranch,
        targetPriceTypeId,
        listKey,
      )
      if (objectMatch) {
        return objectMatch
      }
    }
  }

  if (bestArrayCandidate) {
    return bestArrayCandidate.result
  }

  // Regla 2: Claves planas dinámicas (ej. "Precio_Sucursal central|2894|Contado|4525") y propiedades directas
  const flatMatch = extractContadoFromFlatKeys(
    raw,
    targetBranch,
    targetPriceTypeId,
  )
  if (flatMatch) {
    return flatMatch
  }

  const contadoDirect = toPositivePrice(raw.precio_contado)
  if (contadoDirect !== null) {
    return { price: contadoDirect, source: 'precio_contado' }
  }

  // Si se configuró explícitamente otro canal distinto a precio_menor (ej. precio_mall en pruebas/tienda virtual)
  if (preferredChannel === 'precio_mall') {
    const mallOverride = toPositivePrice(raw.precio_mall)
    if (mallOverride !== null) {
      const retailPrice = toPositivePrice(raw.precio_menor)
      const originalPrice =
        retailPrice !== null && retailPrice > mallOverride
          ? retailPrice
          : undefined
      return {
        price: mallOverride,
        ...(originalPrice !== undefined ? { originalPrice } : {}),
        source: 'precio_mall',
      }
    }
  } else if (preferredChannel === 'precio_autoservicio') {
    const selfServiceOverride = toPositivePrice(raw.precio_autoservicio)
    if (selfServiceOverride !== null) {
      return { price: selfServiceOverride, source: 'precio_autoservicio' }
    }
  }

  // Regla 3: Campo oficial de venta al público en API REST v1 (`precio_menor`) y respaldos minoristas
  const retailDirectCandidates: ReadonlyArray<{
    source: string
    value: unknown
    isMall?: boolean
  }> = [
    { source: 'precio_menor', value: raw.precio_menor },
    { source: 'precio_venta', value: raw.precio_venta },
    { source: 'precio_api', value: raw.precio_api },
    { source: 'precio_mall', value: raw.precio_mall, isMall: true },
    { source: 'precio_autoservicio', value: raw.precio_autoservicio },
    { source: 'precio', value: raw.precio },
  ]

  for (const candidate of retailDirectCandidates) {
    const amount = toPositivePrice(candidate.value)
    if (amount === null) continue

    // Control Facilito suele inicializar precio_mall en 1 cuando la tienda virtual está inactiva
    if (
      candidate.isMall &&
      raw.canales?.tienda_virtual !== true &&
      amount === 1
    ) {
      continue
    }

    return { price: amount, source: candidate.source }
  }

  // Regla 4: Respaldo de precio de venta al público desde el catálogo SQL (cuando la API devuelve 0/null)
  const sqlFallback = toPositivePrice(options.sqlFallbackPrice)
  if (sqlFallback !== null) {
    return { price: sqlFallback, source: 'sql:precio' }
  }

  // Regla 5: Nunca usar `precio_mayor`, `4526`, `costo`, `costo_unitario` ni `costo_unit`
  return { price: 0, source: 'none' }
}

/**
 * Devuelve únicamente campos de precio y sucursal seguros para diagnóstico,
 * excluyendo explícitamente `costo`, `costo_unitario` y `costo_unit`.
 */
export function extractSafeRawPricingSnapshot(
  raw: ControlFacilitoProductRaw,
): Record<string, unknown> {
  const safeKeys: ReadonlyArray<keyof ControlFacilitoProductRaw> = [
    'id',
    'codigo',
    'nombre',
    'id_sucursal',
    'sucursal_id',
    'precio_contado',
    'precio_venta',
    'precio_api',
    'precio_menor',
    'precio_mayor',
    'precio_mall',
    'precio_autoservicio',
    'precio',
    'precios',
    'listas_precios',
    'precios_sucursal',
    'precios_venta',
    'tipos_precio',
    'canales',
  ]

  const snapshot: Record<string, unknown> = {}
  for (const key of safeKeys) {
    if (raw[key] !== undefined) {
      snapshot[key] = raw[key]
    }
  }

  for (const [key, value] of Object.entries(
    raw as unknown as Record<string, unknown>,
  )) {
    const normalizedKey = stripAccents(key).toLowerCase()
    if (normalizedKey.includes('costo')) continue
    if (
      !(key in snapshot) &&
      (normalizedKey.includes('precio') || normalizedKey.includes('contado'))
    ) {
      snapshot[key] = value
    }
  }

  return snapshot
}

function resolvePresentation(raw: ControlFacilitoProductRaw): string {
  const parts: string[] = []
  const size = cleanOptionalText(raw.tamano)
  const unitName = cleanOptionalText(raw.unidad?.nombre)
  const unitSymbol = cleanOptionalText(raw.unidad?.simbolo)
  const packUnits = toFiniteNumber(raw.unidades_por_paquete)

  if (unitName) {
    parts.push(unitName)
  } else if (unitSymbol) {
    parts.push(unitSymbol)
  }

  if (packUnits !== null && packUnits > 1) {
    parts.push(`x ${packUnits}`)
  }

  if (size) {
    parts.push(size)
  }

  return parts.length > 0 ? parts.join(' ') : 'Unidad'
}

function resolveProductImage(
  raw: ControlFacilitoProductRaw,
  categoryId: string,
): string {
  if (Array.isArray(raw.fotos)) {
    for (const candidate of raw.fotos) {
      const valid = sanitizeHttpUrl(candidate)
      if (valid) return valid
    }
  }

  return (
    sanitizeHttpUrl(raw.url_externa) ??
    sanitizeHttpUrl(raw.foto) ??
    sanitizeHttpUrl(raw.imagen) ??
    getFallbackCategoryImage(categoryId)
  )
}

function resolveSubcategory(raw: ControlFacilitoProductRaw): {
  subcategory?: string
  subcategoryId?: string
} {
  if (typeof raw.subcategoria === 'string') {
    const label = cleanOptionalText(raw.subcategoria)
    const id =
      raw.id_subcategoria !== undefined && raw.id_subcategoria !== null
        ? cleanOptionalText(String(raw.id_subcategoria))
        : undefined
    return { subcategory: label, subcategoryId: id }
  }

  if (raw.subcategoria && typeof raw.subcategoria === 'object') {
    const label = cleanOptionalText(raw.subcategoria.nombre)
    const nestedId =
      raw.subcategoria.id !== undefined && raw.subcategoria.id !== null
        ? cleanOptionalText(String(raw.subcategoria.id))
        : undefined
    const fallbackId =
      raw.id_subcategoria !== undefined && raw.id_subcategoria !== null
        ? cleanOptionalText(String(raw.id_subcategoria))
        : undefined
    return { subcategory: label, subcategoryId: nestedId ?? fallbackId }
  }

  if (raw.id_subcategoria !== undefined && raw.id_subcategoria !== null) {
    return { subcategoryId: cleanOptionalText(String(raw.id_subcategoria)) }
  }

  return {}
}

export interface SqlCatalogIndex {
  byId: Map<string, SqlCatalogEntry>
  byCode: Map<string, SqlCatalogEntry[]>
  byCodeNoZeros: Map<string, SqlCatalogEntry[]>
  byName: Map<string, SqlCatalogEntry[]>
}

function normalizeCatalogCode(value: unknown): string {
  if (typeof value !== 'string' && typeof value !== 'number') return ''
  const cleaned = String(value).replace(/\s+/g, '').trim().toUpperCase()
  if (!cleaned || cleaned === '0') return ''
  return cleaned
}

function stripLeadingZeros(code: string): string {
  const stripped = code.replace(/^0+/, '')
  return stripped || code
}

function normalizeCatalogName(value: unknown): string {
  if (typeof value !== 'string') return ''
  return stripAccents(value).toUpperCase().replace(/\s+/g, ' ').trim()
}

function pushBucket<T>(map: Map<string, T[]>, key: string, value: T): void {
  const existing = map.get(key)
  if (existing) {
    existing.push(value)
  } else {
    map.set(key, [value])
  }
}

export function createSqlCatalogIndex(
  entries: ReadonlyArray<SqlCatalogEntry>,
): SqlCatalogIndex {
  const byId = new Map<string, SqlCatalogEntry>()
  const byCode = new Map<string, SqlCatalogEntry[]>()
  const byCodeNoZeros = new Map<string, SqlCatalogEntry[]>()
  const byName = new Map<string, SqlCatalogEntry[]>()

  for (const entry of entries) {
    const id = entry.id?.trim()
    if (id) {
      byId.set(id, entry)
    }

    for (const rawCode of [entry.code, entry.barcode]) {
      const code = normalizeCatalogCode(rawCode)
      if (!code) continue
      pushBucket(byCode, code, entry)
      pushBucket(byCodeNoZeros, stripLeadingZeros(code), entry)
    }

    const normName = normalizeCatalogName(entry.name)
    if (normName) {
      pushBucket(byName, normName, entry)
    }
  }

  return { byId, byCode, byCodeNoZeros, byName }
}

function pickBestWithPrice(
  entries: ReadonlyArray<SqlCatalogEntry>,
): SqlCatalogEntry | undefined {
  return (
    entries.find((entry) => typeof entry.price === 'number' && entry.price > 0) ??
    entries[0]
  )
}

function pickFromCodeBucket(
  bucket: ReadonlyArray<SqlCatalogEntry>,
  normalizedProductName: string,
): SqlCatalogEntry | undefined {
  if (bucket.length === 0) return undefined
  if (bucket.length === 1) return bucket[0]

  if (normalizedProductName) {
    const exactNameMatches = bucket.filter(
      (entry) => normalizeCatalogName(entry.name) === normalizedProductName,
    )
    if (exactNameMatches.length > 0) {
      return pickBestWithPrice(exactNameMatches)
    }
  }

  const firstNormName = normalizeCatalogName(bucket[0].name)
  const allSameName =
    firstNormName.length > 0 &&
    bucket.every((entry) => normalizeCatalogName(entry.name) === firstNormName)
  if (allSameName) {
    return pickBestWithPrice(bucket)
  }

  // Código repetido entre productos distintos sin coincidencia de nombre: no arriesgar un precio equivocado
  return undefined
}

export function findSqlCatalogMatch(
  raw: ControlFacilitoProductRaw,
  index: SqlCatalogIndex = DEFAULT_SQL_CATALOG_INDEX,
): SqlCatalogEntry | undefined {
  // 1. Cruce por id de Control Facilito
  if (raw.id !== undefined && raw.id !== null) {
    const rawIdKey = String(raw.id).trim()
    if (rawIdKey) {
      const byIdHit = index.byId.get(rawIdKey)
      if (byIdHit) return byIdHit
    }
  }

  const normalizedProductName = normalizeCatalogName(raw.nombre)
  const candidateCodes: string[] = []
  for (const rawCode of [raw.codigo, raw.codigo_barras]) {
    const code = normalizeCatalogCode(rawCode)
    if (code && !candidateCodes.includes(code)) {
      candidateCodes.push(code)
    }
  }

  // 2. Cruce por codigo / codigo_barras exacto y sin ceros a la izquierda
  for (const code of candidateCodes) {
    const exactBucket = index.byCode.get(code)
    if (exactBucket) {
      const hit = pickFromCodeBucket(exactBucket, normalizedProductName)
      if (hit) return hit
    }
  }

  for (const code of candidateCodes) {
    const noZeroBucket = index.byCodeNoZeros.get(stripLeadingZeros(code))
    if (noZeroBucket) {
      const hit = pickFromCodeBucket(noZeroBucket, normalizedProductName)
      if (hit) return hit
    }
  }

  // 3. Respaldo por nombre normalizado (mayúsculas, sin acentos ni espacios dobles)
  if (normalizedProductName) {
    const nameBucket = index.byName.get(normalizedProductName)
    if (nameBucket && nameBucket.length > 0) {
      return pickBestWithPrice(nameBucket)
    }
  }

  return undefined
}

const DEFAULT_SQL_CATALOG_INDEX = createSqlCatalogIndex(INVENTORY_CATALOG_ITEMS)

export function mapControlFacilitoProduct(
  raw: ControlFacilitoProductRaw,
  stockMap: Map<string, number>,
  categoryMap: Map<string, MappedCategory>,
  priceChannel?: string,
  rawCategoryIdMap?: Map<string, string>,
  sucursalId?: string,
  priceTypeId?: string,
  sqlCatalogIndex: SqlCatalogIndex = DEFAULT_SQL_CATALOG_INDEX,
): MappedProduct | null {
  const rawName = typeof raw.nombre === 'string' ? raw.nombre.trim() : ''
  const rawId = raw.id ?? raw.codigo
  if (!rawName || rawId === undefined || rawId === null) return null

  const id = String(rawId).trim()
  if (!id) return null

  const sqlMatch = findSqlCatalogMatch(raw, sqlCatalogIndex)
  const sqlDescription =
    typeof sqlMatch?.description === 'string' ? sqlMatch.description.trim() : ''
  const apiDescription =
    typeof raw.descripcion === 'string' ? raw.descripcion.trim() : ''
  const resolvedDescription = sqlDescription || apiDescription

  const rawCategoryName =
    typeof raw.categoria?.nombre === 'string' ? raw.categoria.nombre.trim() : ''
  const rawCategoryId = raw.categoria?.id ?? raw.id_categoria ?? undefined
  const rawCategoryKey =
    rawCategoryId !== undefined && rawCategoryId !== null
      ? String(rawCategoryId).trim()
      : ''
  const matchedCategoryId = rawCategoryKey
    ? rawCategoryIdMap?.get(rawCategoryKey)
    : undefined

  const explicitCategoryId = rawCategoryName
    ? normalizeCategoryId(rawCategoryName, rawCategoryId)
    : matchedCategoryId

  const categoryId =
    !explicitCategoryId || GENERIC_POS_CATEGORY_IDS.has(explicitCategoryId)
      ? inferPharmacyCategory(raw, resolvedDescription)
      : explicitCategoryId

  if (!categoryMap.has(categoryId)) {
    const canonical = CANONICAL_CATEGORY_MAP.get(categoryId)
    if (canonical) {
      categoryMap.set(canonical.id, canonical)
    } else if (rawCategoryName) {
      const derived = mapControlFacilitoCategory({
        id: rawCategoryId,
        nombre: rawCategoryName,
        imagen: raw.categoria?.imagen,
      })
      if (derived) {
        categoryMap.set(derived.id, derived)
      }
    }
  }

  const preferredChannel = resolvePriceChannel(priceChannel)
  const { price, originalPrice } = resolvePricing(raw, {
    preferredChannel,
    sucursalId,
    priceTypeId,
    sqlFallbackPrice: sqlMatch?.price,
  })

  const trackInventory = raw.inventariable !== false
  const inventoryStock = stockMap.get(id)
  const fallbackStock =
    toFiniteNumber(raw.stock_disponible) ??
    toFiniteNumber(raw.cantidad) ??
    toFiniteNumber(raw.stock) ??
    (trackInventory ? 0 : 99)
  const stock = Math.max(0, inventoryStock ?? fallbackStock)

  const description =
    resolvedDescription ||
    `${rawName} disponible en Farmacia Pharma-Wasi, Cochabamba. Consulta con nuestro equipo farmacéutico para orientación personalizada.`
  const shortDescription = resolvedDescription
    ? truncateText(resolvedDescription, 125)
    : ''

  const code = cleanOptionalText(raw.codigo)
  const rawBarcode = cleanOptionalText(raw.codigo_barras)
  const barcode =
    rawBarcode ?? (code && /^\d{8,14}$/.test(code) ? code : undefined)
  const unit =
    cleanOptionalText(raw.unidad?.simbolo) ??
    cleanOptionalText(raw.unidad?.nombre)

  const brand = cleanOptionalText(raw.marca)
  const model = cleanOptionalText(raw.modelo)
  const expirationDate = cleanExpirationDate(
    raw.fecha_vencimiento ?? raw.vencimiento ?? raw.fechaVencimiento,
  )
  const { subcategory, subcategoryId } = resolveSubcategory(raw)

  const firstDescLine = resolvedDescription
    ? truncateText(resolvedDescription.split('\n')[0] ?? '', 80)
    : ''
  const activeIngredient =
    model ||
    firstDescLine ||
    rawCategoryName ||
    'Consultar con farmacéutico'

  const laboratory = brand ?? cleanOptionalText(raw.origen) ?? 'Pharma-Wasi'

  const requiresPrescription = Boolean(
    raw.requiere_receta ?? raw.producto_controlado ?? raw.controlado ?? false,
  )
  const featured = Boolean(
    raw.canales?.tienda_virtual ??
      (toFiniteNumber(raw.canales?.prioridad_tienda) ?? 0) > 0,
  )

  const nameSlug = slugify(rawName) || 'producto'
  const slug = `${nameSlug}-${slugify(id) || id}`

  // Nota de seguridad: `costo`, `costo_unitario` y `costo_unit` nunca se exponen al frontend.
  const mapped: MappedProduct = {
    id,
    slug,
    name: rawName,
    activeIngredient,
    category: categoryId,
    trackInventory,
    laboratory,
    presentation: resolvePresentation(raw),
    price,
    stock,
    requiresPrescription,
    featured,
    rating: 4.8,
    reviewCount: 0,
    shortDescription,
    description,
    usageIndications:
      'Sigue la indicación de tu médico o consulta con nuestro equipo farmacéutico antes de usar.',
    precautions: requiresPrescription
      ? 'Producto sujeto a prescripción médica. Presentar receta vigente al confirmar por WhatsApp.'
      : 'Mantener fuera del alcance de los niños. Conservar en lugar fresco y seco.',
    image: resolveProductImage(raw, categoryId),
  }

  if (code) mapped.code = code
  if (barcode) mapped.barcode = barcode
  if (brand) mapped.brand = brand
  if (subcategory) mapped.subcategory = subcategory
  if (subcategoryId) mapped.subcategoryId = subcategoryId
  if (model) mapped.model = model
  if (expirationDate) mapped.expirationDate = expirationDate
  if (unit) mapped.unit = unit
  if (originalPrice !== undefined) mapped.originalPrice = originalPrice

  return mapped
}

export function mapControlFacilitoCatalog(input: {
  productsRaw: ReadonlyArray<ControlFacilitoProductRaw>
  categoriesRaw: ReadonlyArray<ControlFacilitoCategoryRaw>
  inventoryRaw: ReadonlyArray<ControlFacilitoInventoryRaw>
  almacenId?: string
  sucursalId?: string
  priceTypeId?: string
  priceChannel?: string
  debug?: boolean
  sqlCatalogEntries?: ReadonlyArray<SqlCatalogEntry>
}): { products: MappedProduct[]; categories: MappedCategory[] } {
  const categoryMap = new Map<string, MappedCategory>()
  const rawCategoryIdMap = new Map<string, string>()

  for (const rawCategory of input.categoriesRaw) {
    const mappedCategory = mapControlFacilitoCategory(rawCategory)
    if (mappedCategory) {
      if (!categoryMap.has(mappedCategory.id)) {
        categoryMap.set(mappedCategory.id, mappedCategory)
      }
      if (rawCategory.id !== undefined && rawCategory.id !== null) {
        const rawKey = String(rawCategory.id).trim()
        if (rawKey) {
          rawCategoryIdMap.set(rawKey, mappedCategory.id)
        }
      }
    }
  }

  const sqlCatalogIndex =
    input.sqlCatalogEntries !== undefined
      ? createSqlCatalogIndex(input.sqlCatalogEntries)
      : DEFAULT_SQL_CATALOG_INDEX
  const stockMap = buildStockMap(input.inventoryRaw, input.almacenId)
  const products: MappedProduct[] = []
  const categoryProductCounts = new Map<string, number>()
  const shouldLogZeroPrice =
    Boolean(input.debug) ||
    (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production')
  let loggedZeroPrice = false

  for (const rawProduct of input.productsRaw) {
    const mappedProduct = mapControlFacilitoProduct(
      rawProduct,
      stockMap,
      categoryMap,
      input.priceChannel,
      rawCategoryIdMap,
      input.sucursalId,
      input.priceTypeId,
      sqlCatalogIndex,
    )
    if (mappedProduct) {
      if (mappedProduct.price === 0 && !loggedZeroPrice && shouldLogZeroPrice) {
        console.warn(
          '[ControlFacilito][resolvePricing] Primer producto con precio 0 (sin costo):',
          extractSafeRawPricingSnapshot(rawProduct),
        )
        loggedZeroPrice = true
      }
      categoryProductCounts.set(
        mappedProduct.category,
        (categoryProductCounts.get(mappedProduct.category) ?? 0) + 1,
      )
      products.push(mappedProduct)
    }
  }

  let categories: MappedCategory[]
  if (input.productsRaw.length > 0) {
    const ordered: MappedCategory[] = []
    const addedIds = new Set<string>()

    for (const canonical of CANONICAL_PHARMA_CATEGORIES) {
      if ((categoryProductCounts.get(canonical.id) ?? 0) > 0) {
        ordered.push(canonical)
        addedIds.add(canonical.id)
      }
    }

    for (const [categoryId, category] of categoryMap.entries()) {
      if (addedIds.has(categoryId)) continue
      if ((categoryProductCounts.get(categoryId) ?? 0) > 0) {
        ordered.push(category)
        addedIds.add(categoryId)
      }
    }

    categories = ordered.length > 0 ? ordered : [...CANONICAL_PHARMA_CATEGORIES]
  } else {
    const filtered: MappedCategory[] = []
    let hasSpecificNonGeneric = false

    for (const [categoryId, category] of categoryMap.entries()) {
      if (IGNORED_EMPTY_POS_CATEGORY_IDS.has(categoryId)) continue
      const canonical = CANONICAL_CATEGORY_MAP.get(categoryId)
      filtered.push(canonical ?? category)
      if (!GENERIC_POS_CATEGORY_IDS.has(categoryId)) {
        hasSpecificNonGeneric = true
      }
    }

    categories =
      hasSpecificNonGeneric && filtered.length > 0
        ? filtered
        : [...CANONICAL_PHARMA_CATEGORIES]
  }

  return {
    products,
    categories,
  }
}
