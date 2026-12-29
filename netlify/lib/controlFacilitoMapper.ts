export type PriceChannel =
  | 'precio_mall'
  | 'precio_menor'
  | 'precio_mayor'
  | 'precio_autoservicio'

export interface ControlFacilitoCategoryRaw {
  id?: number | string | null
  nombre?: string | null
  imagen?: string | null
  prioridad?: number | null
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
  unidad?: ControlFacilitoUnitRaw | null
  costo?: number | string | null
  precio_menor?: number | string | null
  precio_mayor?: number | string | null
  precio_mall?: number | string | null
  precio_autoservicio?: number | string | null
  precio?: number | string | null
  precio_venta?: number | string | null
  inventariable?: boolean | null
  cantidad_minima?: number | string | null
  unidades_por_paquete?: number | string | null
  marca?: string | null
  modelo?: string | null
  origen?: string | null
  tamano?: string | null
  fotos?: ReadonlyArray<string | null | undefined> | null
  foto?: string | null
  imagen?: string | null
  canales?: ControlFacilitoChannelsRaw | null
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

const VALID_PRICE_CHANNELS: ReadonlySet<string> = new Set<PriceChannel>([
  'precio_mall',
  'precio_menor',
  'precio_mayor',
  'precio_autoservicio',
])

const FALLBACK_IMAGES: Record<string, string> = {
  medicamentos: '/images/cat-medicamentos.jpg',
  vitaminas: '/images/cat-vitaminas.jpg',
  'cuidado-personal': '/images/cat-cuidado-personal.jpg',
  'mama-y-bebe': '/images/cat-mama-bebe.jpg',
  nutricion: '/images/cat-nutricion.jpg',
  'primeros-auxilios': '/images/cat-primeros-auxilios.jpg',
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

function resolvePricing(
  raw: ControlFacilitoProductRaw,
  preferredChannel: PriceChannel,
): { price: number; originalPrice?: number } {
  const channelOrder: PriceChannel[] = [
    preferredChannel,
    'precio_menor',
    'precio_mall',
    'precio_autoservicio',
    'precio_mayor',
  ]

  let price = 0
  let usedChannel: PriceChannel | null = null

  for (const channel of channelOrder) {
    const candidate = toFiniteNumber(raw[channel])
    if (candidate !== null && candidate > 0) {
      price = candidate
      usedChannel = channel
      break
    }
  }

  if (price === 0) {
    const fallback =
      toFiniteNumber(raw.precio) ?? toFiniteNumber(raw.precio_venta) ?? 0
    price = Math.max(0, fallback)
  }

  const retailPrice = toFiniteNumber(raw.precio_menor)
  const originalPrice =
    usedChannel === 'precio_mall' &&
    retailPrice !== null &&
    retailPrice > price &&
    price > 0
      ? retailPrice
      : undefined

  return { price, originalPrice }
}

function resolvePresentation(raw: ControlFacilitoProductRaw): string {
  const parts: string[] = []
  const size = typeof raw.tamano === 'string' ? raw.tamano.trim() : ''
  const unitName =
    typeof raw.unidad?.nombre === 'string' ? raw.unidad.nombre.trim() : ''
  const unitSymbol =
    typeof raw.unidad?.simbolo === 'string' ? raw.unidad.simbolo.trim() : ''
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
    sanitizeHttpUrl(raw.foto) ??
    sanitizeHttpUrl(raw.imagen) ??
    getFallbackCategoryImage(categoryId)
  )
}

export function mapControlFacilitoProduct(
  raw: ControlFacilitoProductRaw,
  stockMap: Map<string, number>,
  categoryMap: Map<string, MappedCategory>,
  priceChannel?: string,
  rawCategoryIdMap?: Map<string, string>,
): MappedProduct | null {
  const rawName = typeof raw.nombre === 'string' ? raw.nombre.trim() : ''
  const rawId = raw.id ?? raw.codigo
  if (!rawName || rawId === undefined || rawId === null) return null

  const id = String(rawId).trim()
  if (!id) return null

  const rawCategoryName = raw.categoria?.nombre ?? undefined
  const rawCategoryId = raw.categoria?.id ?? raw.id_categoria ?? undefined
  const rawCategoryKey =
    rawCategoryId !== undefined && rawCategoryId !== null
      ? String(rawCategoryId).trim()
      : ''
  const matchedCategoryId = rawCategoryKey
    ? rawCategoryIdMap?.get(rawCategoryKey)
    : undefined
  const categoryId =
    matchedCategoryId ?? normalizeCategoryId(rawCategoryName, rawCategoryId)

  if (!categoryMap.has(categoryId)) {
    const derived = mapControlFacilitoCategory({
      id: rawCategoryId,
      nombre: rawCategoryName ?? categoryId,
      imagen: raw.categoria?.imagen,
    })
    if (derived) {
      categoryMap.set(derived.id, derived)
    }
  }

  const preferredChannel = resolvePriceChannel(priceChannel)
  const { price, originalPrice } = resolvePricing(raw, preferredChannel)

  const inventoryStock = stockMap.get(id)
  const fallbackStock =
    toFiniteNumber(raw.stock_disponible) ??
    toFiniteNumber(raw.stock) ??
    (raw.inventariable === false ? 99 : 0)
  const stock = Math.max(0, inventoryStock ?? fallbackStock)

  const rawDescription =
    typeof raw.descripcion === 'string' ? raw.descripcion.trim() : ''
  const description =
    rawDescription ||
    `${rawName} disponible en Farmacia Pharma-Wasi, Cochabamba. Consulta con nuestro equipo farmacéutico para orientación personalizada.`
  const shortDescription = truncateText(description, 110)

  const code =
    typeof raw.codigo === 'string' && raw.codigo.trim()
      ? raw.codigo.trim()
      : undefined
  const barcode =
    typeof raw.codigo_barras === 'string' && raw.codigo_barras.trim()
      ? raw.codigo_barras.trim()
      : undefined
  const unit =
    typeof raw.unidad?.simbolo === 'string' && raw.unidad.simbolo.trim()
      ? raw.unidad.simbolo.trim()
      : typeof raw.unidad?.nombre === 'string' && raw.unidad.nombre.trim()
        ? raw.unidad.nombre.trim()
        : undefined

  const activeIngredient =
    (typeof raw.modelo === 'string' && raw.modelo.trim()) ||
    (typeof rawCategoryName === 'string' && rawCategoryName.trim()) ||
    'Consultar con farmacéutico'

  const laboratory =
    (typeof raw.marca === 'string' && raw.marca.trim()) ||
    (typeof raw.origen === 'string' && raw.origen.trim()) ||
    'Pharma-Wasi'

  const requiresPrescription = Boolean(
    raw.requiere_receta ?? raw.producto_controlado ?? raw.controlado ?? false,
  )
  const featured = Boolean(
    raw.canales?.tienda_virtual ?? (toFiniteNumber(raw.canales?.prioridad_tienda) ?? 0) > 0,
  )

  const nameSlug = slugify(rawName) || 'producto'
  const slug = `${nameSlug}-${slugify(id) || id}`

  // Nota de seguridad: el campo `costo` nunca se copia ni expone al frontend.
  const mapped: MappedProduct = {
    id,
    slug,
    name: rawName,
    activeIngredient,
    category: categoryId,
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
  if (unit) mapped.unit = unit
  if (originalPrice !== undefined) mapped.originalPrice = originalPrice

  return mapped
}

export function mapControlFacilitoCatalog(input: {
  productsRaw: ReadonlyArray<ControlFacilitoProductRaw>
  categoriesRaw: ReadonlyArray<ControlFacilitoCategoryRaw>
  inventoryRaw: ReadonlyArray<ControlFacilitoInventoryRaw>
  almacenId?: string
  priceChannel?: string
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

  const stockMap = buildStockMap(input.inventoryRaw, input.almacenId)
  const products: MappedProduct[] = []

  for (const rawProduct of input.productsRaw) {
    const mappedProduct = mapControlFacilitoProduct(
      rawProduct,
      stockMap,
      categoryMap,
      input.priceChannel,
      rawCategoryIdMap,
    )
    if (mappedProduct) {
      products.push(mappedProduct)
    }
  }

  return {
    products,
    categories: Array.from(categoryMap.values()),
  }
}
