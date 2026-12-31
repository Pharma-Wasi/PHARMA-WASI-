import rawCategoryMap from '../data/mapa-categorias.json' with { type: 'json' }

export const UNIFIED_CATEGORY_IDS = [
  'medicamentos',
  'vitaminas',
  'cuidado-personal',
  'dermocosmetica',
  'mama-y-bebe',
  'primeros-auxilios',
  'equipos-medicos',
  'nutricion',
  'cuidado-bucal',
] as const

export type UnifiedCategoryId = (typeof UNIFIED_CATEGORY_IDS)[number]

export const UNIFIED_CATEGORY_SET: ReadonlySet<string> = new Set(
  UNIFIED_CATEGORY_IDS,
)

export interface CategoryMapEntry {
  category: UnifiedCategoryId
  nameNormalized: string
  sku?: string
}

export interface CategoryMapFile {
  version: number
  updatedAt: string
  categories: readonly UnifiedCategoryId[]
  byId: Record<string, CategoryMapEntry>
}

export type CategoryOverrides = Partial<Record<string, UnifiedCategoryId>>

export type CategoryResolutionSource =
  | 'override'
  | 'map-id'
  | 'map-sku'
  | 'map-name'
  | 'keyword'
  | 'api-fallback'

export interface CategoryResolutionResult {
  category: UnifiedCategoryId
  source: CategoryResolutionSource
}

export interface ClassifiableProductInput {
  id?: string
  code?: string
  barcode?: string
  name: string
  description?: string
  shortDescription?: string
  brand?: string
  laboratory?: string
  category?: string
}

export function normalizeClassifierText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

const INVALID_SKU_VALUES: ReadonlySet<string> = new Set([
  '',
  '0',
  'S/C',
  'N/A',
  'NA',
  'NONE',
  '-',
])

export function normalizeSkuKey(value: string): string {
  const normalized = value.trim().toUpperCase()
  if (INVALID_SKU_VALUES.has(normalized)) {
    return ''
  }
  return normalized
}

function isUnifiedCategoryId(value: unknown): value is UnifiedCategoryId {
  return typeof value === 'string' && UNIFIED_CATEGORY_SET.has(value)
}

const CATEGORY_MAP_DATA = rawCategoryMap as CategoryMapFile

const BY_ID_INDEX = new Map<string, UnifiedCategoryId>()
const SKU_CANDIDATES = new Map<string, Set<UnifiedCategoryId>>()
const NAME_CANDIDATES = new Map<string, Set<UnifiedCategoryId>>()

for (const [rawId, entry] of Object.entries(CATEGORY_MAP_DATA.byId)) {
  const id = rawId.trim()
  if (!id || !isUnifiedCategoryId(entry.category)) continue

  BY_ID_INDEX.set(id, entry.category)

  if (entry.sku) {
    const skuKey = normalizeSkuKey(entry.sku)
    if (skuKey) {
      let categories = SKU_CANDIDATES.get(skuKey)
      if (!categories) {
        categories = new Set<UnifiedCategoryId>()
        SKU_CANDIDATES.set(skuKey, categories)
      }
      categories.add(entry.category)
    }
  }

  const nameKey = normalizeClassifierText(entry.nameNormalized)
  if (nameKey) {
    let categories = NAME_CANDIDATES.get(nameKey)
    if (!categories) {
      categories = new Set<UnifiedCategoryId>()
      NAME_CANDIDATES.set(nameKey, categories)
    }
    categories.add(entry.category)
  }
}

// Excluye SKUs o nombres que correspondan a más de una categoría distinta
// (ej. códigos genéricos reutilizados en Control Facilito como 246246 o 2347980126887).
const SKU_INDEX = new Map<string, UnifiedCategoryId>()
for (const [skuKey, categories] of SKU_CANDIDATES) {
  if (categories.size === 1) {
    const [onlyCategory] = categories
    SKU_INDEX.set(skuKey, onlyCategory)
  }
}

const NAME_INDEX = new Map<string, UnifiedCategoryId>()
for (const [nameKey, categories] of NAME_CANDIDATES) {
  if (categories.size === 1) {
    const [onlyCategory] = categories
    NAME_INDEX.set(nameKey, onlyCategory)
  }
}

let runtimeOverrides: Record<string, UnifiedCategoryId> = {}

export function setCategoryOverrides(overrides: CategoryOverrides): void {
  const next: Record<string, UnifiedCategoryId> = {}
  for (const [rawId, category] of Object.entries(overrides)) {
    const id = rawId.trim()
    if (id && isUnifiedCategoryId(category)) {
      next[id] = category
    }
  }
  runtimeOverrides = next
}

export function getCategoryOverrides(): Readonly<
  Record<string, UnifiedCategoryId>
> {
  return { ...runtimeOverrides }
}

export function clearCategoryOverrides(): void {
  runtimeOverrides = {}
}

export function getCategoryMapData(): CategoryMapFile {
  return CATEGORY_MAP_DATA
}

function sanitizeDescriptionForClassification(raw: string): string {
  let cleaned = normalizeClassifierText(raw)
  if (!cleaned) return ''

  // Quita el texto de respaldo generado automáticamente por Pharma-Wasi.
  cleaned = cleaned.replace(
    /disponible en farmacia pharma-wasi[\s\S]*$/g,
    ' ',
  )

  // Quita menciones de "libre de alcohol / sin alcohol / 0% alcohol" y alcoholes cosméticos.
  cleaned = cleaned.replace(
    /\b(?:libre de|sin|0\s*%|cero)\s+alcohol\b/g,
    ' ',
  )
  cleaned = cleaned.replace(
    /\balcohol(?:es)?\s+(?:cetearilico|cetilico|estearilico|bencilico|feniletilico|denat\.?|polivinilico)\b/g,
    ' ',
  )

  // Quita sales y excipientes minerales que provocan falsos positivos de vitaminas.
  cleaned = cleaned.replace(
    /\b(?:sorbato|clavulanato|sulfoguayacolato|cloruro|citrato|bicarbonato|yoduro|benzoato|hidroxido|estearato|fosfato|sulfato|carbonato)\s+de\s+(?:potasio|sodio|calcio|magnesio|zinc)\b/g,
    ' ',
  )
  cleaned = cleaned.replace(
    /\bsal\s+de\s+(?:calcio|sodio|potasio|magnesio)\b/g,
    ' ',
  )

  // Quita advertencias de embarazo, lactancia y uso pediátrico.
  cleaned = cleaned.replace(
    /\b(?:durante\s+el\s+)?embarazo\s+y\s+(?:la\s+)?lactancia\b/g,
    ' ',
  )
  cleaned = cleaned.replace(
    /\b(?:no\s+usar|no\s+administrar|evitar|contraindicad[oa]|precaucion(?:es)?|consultar\s+(?:al|con\s+el)\s+medico)[^.;\n]{0,80}\b(?:embarazo|lactancia|ninos|pediatric[oa]s?|bebe(?:s)?)\b/g,
    ' ',
  )

  // Quita referencias a sabores que provocan falsos positivos en nutrición.
  cleaned = cleaned.replace(
    /\bsabor\s+(?:a\s+)?(?:miel|limon|naranja|frutilla|fresa|menta|eucalipto|cereza|uva|chocolate|vainilla)\b/g,
    ' ',
  )

  return cleaned.replace(/\s+/g, ' ').trim()
}

const ORAL_MED_FORM =
  /\b(comp|compr|comprimido|caps|capsula|tab|tableta|susp|suspension|jarabe|jbe|gotas|gts|amp|ampolla|inyec|inyectable|sobre|sachet|supositorio|ovulo|elixir)\b/

const NEBULIZER_DRUG_GUARD =
  /\b(solucion para nebulizar|para nebulizar|salbutamol|budesonida|bromuro de ipratropio|ambroxol)\b/

const MEDICAL_EQUIP_NAME =
  /\btensiometro|\btermometro|\boximetro|\bpulsioximetro|\bnebulizador|\bglucometro|\btiras? reactivas?|\blanceta|\bestetoscopio|\bfonendoscopio|\baerocamara|\binhalocamara|\bfaja\b|\brodillera\b|\btobillera\b|\bmunequera\b|\bcollarin\b|\bcabestrillo\b|\bbolsa de agua\b|\bbolsa termica\b|\bcompresa (?:termica|fria|gel)|\baspirador nasal\b|\bsaturador\b|\bbalanza\b|\bmuleta|\bbaston\b|\bsilla de ruedas\b|\bortopedic|\bmonitor de presion\b|\bvenoclisis\b|\bcateter\b|\bbranula\b|\bsonda\b|\bbajalengua\b|\bchata\b|\borinal\b|\birrigador\b|\bperilla\b/

const MEDICAL_EQUIP_BRAND =
  /\bomron\b|\baccu-?chek\b|\bfreestyle\b|\bbeurer\b|\bmicrolife\b|\bcitizen\b|\brossmax\b|\bcontour\b|\bonetouch\b|\bg-?tech\b|\blittmann\b/

const ORAL_CARE_NAME =
  /\bpasta dental\b|\bcrema dental\b|\bdentifrico\b|\bcepillo\b|\binterdental\b|\bhilo dental\b|\bseda dental\b|\benjuague\b|\bcolutorio\b|\bbucal\b|\bodont|\bdental\b|\bcorega\b|\bfijador\b.*\bdent|\baftisan\b|\bafta|\bgingiv|\bplax\b|\blisterine\b|\bsensodyne\b|\bcolgate\b|\boral[- ]?b\b|\bpepsodent\b|\bkolynos\b|\bclorex\b|\bperioaid\b|\bencias\b|\bprotesis\b/

const ORAL_CARE_BRAND =
  /\bcolgate\b|\boral[- ]?b\b|\bsensodyne\b|\blisterine\b|\bpepsodent\b|\bcorega\b|\blacer\b|\bcuraprox\b|\bparodontax\b|\bvitis\b|\bkolynos\b|\baquafresh\b/

const ORAL_CARE_DESC =
  /\b(?:crema dental|pasta dental|enjuague bucal|colutorio)\b/

const FIRST_AID_NAME =
  /\b(?:curita|curitas|venda|vendaje|gasa|gasas|esparadrapo|micropore|agua oxigenada|povidona|merthiolate|jeringa|aguja|botiquin|aposito|cloruro de benzalconio|agua desionizada|agua destilada)\b/

const FIRST_AID_COTTON = /\balgodon\b/
const FIRST_AID_COTTON_EXCLUDE = /\b(?:desmaquillante|tampon|tampones)\b/
const FIRST_AID_GLOVE =
  /\bguantes?\b.*\b(?:latex|nitrilo|quirurgic[oa]s?|examen)\b|\b(?:latex|nitrilo|quirurgic[oa]s?|examen)\b.*\bguantes?\b/
const FIRST_AID_MASK =
  /\bbarbijo|\bmascarillas?\s+(?:quirurgica|kn95|n95|desechable|medica)\b/
const FIRST_AID_ALCOHOL =
  /\balcohol\b.*\b(?:medicinal|etilico|en gel|antiseptico|isopropilico|70\s*%|96\s*%|70°|96°|70\b|96\b)\b|\balcohol\s+(?:medicinal|etilico|en gel|antiseptico|isopropilico)\b/
const FIRST_AID_DESC =
  /\b(?:solucion antiseptica para heridas|material de curacion|venda elastica|gasa esteril)\b/

const MEDICATION_GUARD =
  /\b(?:hedera helix|expectorante|mucolitico|broncodilatador|antibiotico|antimicotico|antifungico|antiviral|antiparasitario|analgesico|antiinflamatorio|antipiretico|antihistaminico|antialergico|antihipertensivo|antiespasmodico|antiacido|anticonceptivo|corticoide|corticosteroide|descongestivo|antigripal|antitusivo|laxante|antidiarreico|salbutamol|paracetamol|ibuprofeno|diclofenaco|amoxicilina|azitromicina|ciprofloxacino|omeprazol|losartan|enalapril|metformina|loratadina|cetirizina|clorfenamina|dexametasona|betametasona|clotrimazol|ketoconazol|fluconazol|metronidazol|albendazol|ciclobenzaprina|sildenafilo|tadalafilo|levonorgestrel|dicloxacilina|solucion para nebulizar|probiotico|probioticos|lactobacillus|bifidobacterium|saccharomyces|bacillus clausii|flora intestinal|restaurador de la flora|simbiotico|biogaia|bagovital|multiflora|enterogermina|lactoregen|florestor|proflora|la reina obrera)\b/

const ADULT_DIAPER_EXCLUDE =
  /\b(?:adulto|adultos|incontinencia|tena|plenitud|cotidian|procer)\b/

const MAMA_BEBE_PATTERN =
  /\b(?:formula infantil|leche infantil|leche maternizada|nan\s*[123]|similac|enfamil|nutrilon|biberon|chupete|tetina|mamadera|antiescaldadur|antiescaldante|panitos humedos|toallas? humedas|toallitas humedas|prenatal|maternal|pediaglos|pompiglos|hipoglos|desitin|johnson'?s?\s*baby|huggies|pampers|babysec|prueba de embarazo|test de embarazo|test embarazo|hcg|fem\s*test|evatest|predictor|gonadotropina corionica)\b/

const BABY_DIAPER_PATTERN = /\bpanal(?:es)?\b/

const CUIDADO_PERSONAL_PATTERN =
  /\b(?:desodorante|antitranspirante|roll-?on|shampoo|champu|acondicionador|mascarilla capilar|crema para peinar|tinte|toalla higienica|toallas higienicas|protector diario|protectores diarios|tampon|tampones|copa menstrual|panal(?:es)?\s+adulto|incontinencia|tena|plenitud|cotidian|procer|preservativo|condon|lubricante intimo|gel intimo|jabon intimo|repelente|afeitar|rastrillo|talco|perfume|colonia|quitaesmalte|hisopo|hisopos|cotonete|cotonetes|gel de ducha|jabon de tocador|almoval)\b/

const DERMO_NAME =
  /\b(?:protector solar|bloqueador|fotoprotector|fps|spf|crema facial|gel facial|limpiador facial|espuma facial|serum|agua micelar|micelar|contorno de ojos|antiarrugas|antiedad|antimanchas|despigmentante|acido hialuronico|retinol|niacinamida|anti\s*acne|dermolimpiador|dermocosmet|emoliente|exfoliante|tonico facial|mascarilla facial|balsamo labial|manteca de cacao|crema hidratante|crema nutritiva|crema regeneradora|crema corporal|crema de manos|crema para manos|locion corporal|locion hidratante|rosa mosqueta|gel de silicona|cicatrizante|vaselina)\b/

const DERMO_BRAND =
  /\b(?:eucerin|la roche|bioderma|isdin|cetaphil|cerave|vichy|avene|uriage|sesderma|heliocare|neutrogena|cicatricure|asepxia|bagovit|bepanthen|dermasecol|hinds|umbrella|suncare|anthelios|photoderm|lubriderm|ponds|nivea|babaria)\b/

const NUTRICION_PATTERN =
  /\b(?:proteina|whey|creatina|bcaa|glutamina|pre-?entreno|colageno|ensure|glucerna|pediasure|fontactiv|sustagen|enterex|suplemento nutricional|nutricion deportiva|barra proteica|fibra alimentaria|fibra dietetica|stevia|edulcorante|miel natural|bebida energetica|gaseosa|agua mineral)\b/

const VITAMINAS_PATTERN =
  /\b(?:multivitamin|polivitamin|complejo b|vitamina\s+(?:a|b|c|d|e|k|b1|b6|b12|d3)\b|acido folico|omega\s*3|aceite de pescado|biotina|calcio\s*\+\s*vitamina|hierro|sulfato ferroso|fumarato ferroso|equinacea|jalea real|ginseng|coenzima q10|melatonina|suplemento vitaminico|defensas|inmune|centrum|pharmaton|berocca|redoxon|supradyn|dayamineral|neurobion|bedoyecta|bioelton|vitybell)\b/

const MAGNESIUM_PATTERN = /\bmagnesio\b/
const NON_SUPPLEMENT_MAGNESIUM = /\bhidroxido\b/

function isFirstAidProduct(name: string, cleanedDesc: string): boolean {
  if (FIRST_AID_NAME.test(name)) return true
  if (FIRST_AID_COTTON.test(name) && !FIRST_AID_COTTON_EXCLUDE.test(name)) {
    return true
  }
  if (FIRST_AID_GLOVE.test(name)) return true
  if (FIRST_AID_MASK.test(name)) return true
  if (FIRST_AID_ALCOHOL.test(name)) return true
  if (FIRST_AID_DESC.test(cleanedDesc)) return true
  return false
}

/**
 * Clasificador automático por palabras clave (Prioridad 2) para productos nuevos
 * que aún no estén registrados en src/data/mapa-categorias.json.
 */
export function classifyByKeywords(
  product: ClassifiableProductInput,
): UnifiedCategoryId | null {
  const name = normalizeClassifierText(product.name ?? '')
  const brandText = normalizeClassifierText(
    [product.brand ?? '', product.laboratory ?? ''].join(' '),
  )
  const rawDescription = [product.description ?? '', product.shortDescription ?? '']
    .filter(Boolean)
    .join(' ')
  const cleanedDesc = sanitizeDescriptionForClassification(rawDescription)

  const isOralMed = ORAL_MED_FORM.test(name)
  const isNebulizerDrug =
    NEBULIZER_DRUG_GUARD.test(name) || NEBULIZER_DRUG_GUARD.test(cleanedDesc)

  // 1. Equipos médicos (protegiendo medicamentos líquidos para nebulizar y formas orales).
  if (
    !isOralMed &&
    !isNebulizerDrug &&
    !/\b(?:ml|spray|nasal)\b/.test(name.replace(/aspirador nasal/g, '')) &&
    !/\bcompresa de gasa\b/.test(name) &&
    (MEDICAL_EQUIP_NAME.test(name) || MEDICAL_EQUIP_BRAND.test(brandText))
  ) {
    return 'equipos-medicos'
  }

  const isFirstAid = isFirstAidProduct(name, cleanedDesc)

  // 2. Cuidado bucal.
  if (
    !isOralMed &&
    !isFirstAid &&
    (ORAL_CARE_NAME.test(name) ||
      ORAL_CARE_BRAND.test(brandText) ||
      ORAL_CARE_DESC.test(cleanedDesc))
  ) {
    return 'cuidado-bucal'
  }

  // 3. Primeros auxilios.
  if (isFirstAid && !isOralMed && !isNebulizerDrug) {
    return 'primeros-auxilios'
  }

  // 4. Resguardo de medicamentos: evita que fármacos se filtren a vitaminas, bebé, dermo o nutrición.
  if (
    isNebulizerDrug ||
    MEDICATION_GUARD.test(name) ||
    MEDICATION_GUARD.test(cleanedDesc)
  ) {
    return 'medicamentos'
  }

  // 5. Mamá y Bebé (excluyendo pañales para adultos).
  const isAdultDiaper = ADULT_DIAPER_EXCLUDE.test(name)
  if (
    !isAdultDiaper &&
    (MAMA_BEBE_PATTERN.test(name) ||
      BABY_DIAPER_PATTERN.test(name) ||
      MAMA_BEBE_PATTERN.test(cleanedDesc))
  ) {
    return 'mama-y-bebe'
  }

  // 6. Cuidado personal (se evalúa antes que dermocosmética para desodorantes, capilares, íntimo, etc.).
  if (
    !isOralMed &&
    (CUIDADO_PERSONAL_PATTERN.test(name) ||
      (isAdultDiaper && BABY_DIAPER_PATTERN.test(name)) ||
      (CUIDADO_PERSONAL_PATTERN.test(cleanedDesc) &&
        !DERMO_NAME.test(name)))
  ) {
    return 'cuidado-personal'
  }

  // 7. Dermocosmética.
  if (
    !isOralMed &&
    (DERMO_NAME.test(name) ||
      DERMO_BRAND.test(brandText) ||
      DERMO_NAME.test(cleanedDesc))
  ) {
    return 'dermocosmetica'
  }

  // 8. Nutrición y deporte.
  if (NUTRICION_PATTERN.test(name) || NUTRICION_PATTERN.test(cleanedDesc)) {
    return 'nutricion'
  }

  // 9. Vitaminas y suplementos.
  if (
    VITAMINAS_PATTERN.test(name) ||
    VITAMINAS_PATTERN.test(cleanedDesc) ||
    (MAGNESIUM_PATTERN.test(name) && !NON_SUPPLEMENT_MAGNESIUM.test(name))
  ) {
    return 'vitaminas'
  }

  return null
}

/**
 * Resuelve la categoría oficial respetando el orden estricto de prioridad:
 * 1) Override en memoria (futuro panel admin) o mapa-categorias.json (id -> sku único -> nombre único)
 * 2) Clasificador automático por palabras clave en nombre y descripción
 * 3) Categoría original devuelta por la API de Control Facilito
 */
export function resolveProductCategoryWithSource(
  product: ClassifiableProductInput,
  extraOverrides?: CategoryOverrides,
  options?: { ignoreRuntimeOverrides?: boolean },
): CategoryResolutionResult {
  const id = (product.id ?? '').trim()

  // Prioridad 1a: Override puntual (parámetro) y override en tiempo de ejecución (panel admin / catalog-controls.json).
  if (id) {
    const paramOverride = extraOverrides?.[id]
    if (isUnifiedCategoryId(paramOverride)) {
      return { category: paramOverride, source: 'override' }
    }

    if (!options?.ignoreRuntimeOverrides) {
      const activeOverride = runtimeOverrides[id]
      if (isUnifiedCategoryId(activeOverride)) {
        return { category: activeOverride, source: 'override' }
      }
    }

    // Prioridad 1b: Mapa curado por ID exacto.
    const mappedById = BY_ID_INDEX.get(id)
    if (mappedById) {
      return { category: mappedById, source: 'map-id' }
    }
  }

  // Prioridad 1c: Respaldo por SKU / código de barras (solo si no tiene colisión de categorías).
  const skuCandidates = [product.code, product.barcode]
  for (const rawSku of skuCandidates) {
    if (!rawSku) continue
    const skuKey = normalizeSkuKey(rawSku)
    if (!skuKey) continue
    const mappedBySku = SKU_INDEX.get(skuKey)
    if (mappedBySku) {
      return { category: mappedBySku, source: 'map-sku' }
    }
  }

  // Prioridad 1d: Respaldo por nombre normalizado (solo si no tiene colisión de categorías).
  const nameKey = normalizeClassifierText(product.name ?? '')
  if (nameKey) {
    const mappedByName = NAME_INDEX.get(nameKey)
    if (mappedByName) {
      return { category: mappedByName, source: 'map-name' }
    }
  }

  // Prioridad 2: Clasificador automático por palabras clave para productos nuevos.
  const keywordCategory = classifyByKeywords(product)
  if (keywordCategory) {
    return { category: keywordCategory, source: 'keyword' }
  }

  // Prioridad 3: Categoría original de la API de Control Facilito.
  if (isUnifiedCategoryId(product.category)) {
    return { category: product.category, source: 'api-fallback' }
  }

  return { category: 'medicamentos', source: 'api-fallback' }
}

export function resolveProductCategory(
  product: ClassifiableProductInput,
  extraOverrides?: CategoryOverrides,
  options?: { ignoreRuntimeOverrides?: boolean },
): UnifiedCategoryId {
  return resolveProductCategoryWithSource(product, extraOverrides, options)
    .category
}
