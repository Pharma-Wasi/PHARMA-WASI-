import type { Product } from '@/types'
import { normalizeSearchText } from '@/utils/format'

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

export type CategoryFilterGroup = 'medicamentos' | 'bienestar'

export interface UnifiedCategoryDefinition {
  id: UnifiedCategoryId
  name: string
  shortName: string
  subtitle: string
  ctaLabel: string
  pastelBg: string
  cardTint: string
  bannerImage: string
  group: CategoryFilterGroup
}

export const UNIFIED_CATEGORIES: ReadonlyArray<UnifiedCategoryDefinition> = [
  {
    id: 'medicamentos',
    name: 'Medicamentos',
    shortName: 'Medicamentos',
    subtitle: 'Analgésicos • Antibióticos • Antigripales • Antiinflamatorios',
    ctaLabel: 'Explorar medicamentos',
    pastelBg: '#e8f3fe',
    cardTint: '#f2f7fd',
    bannerImage: '/images/categories/medicamentos.webp',
    group: 'medicamentos',
  },
  {
    id: 'vitaminas',
    name: 'Vitaminas y Suplementos',
    shortName: 'Vitaminas',
    subtitle: 'Multivitamínicos • Defensas • Minerales • Energía',
    ctaLabel: 'Ver productos',
    pastelBg: '#fef3d9',
    cardTint: '#fff9eb',
    bannerImage: '/images/categories/vitaminas.webp',
    group: 'bienestar',
  },
  {
    id: 'cuidado-personal',
    name: 'Cuidado Personal',
    shortName: 'Cuidado Personal',
    subtitle: 'Higiene • Desodorantes • Cuidado capilar y corporal',
    ctaLabel: 'Ver productos',
    pastelBg: '#e4f6f4',
    cardTint: '#f1fbf9',
    bannerImage: '/images/categories/cuidado-personal.webp',
    group: 'bienestar',
  },
  {
    id: 'dermocosmetica',
    name: 'Dermocosmética',
    shortName: 'Dermocosmética',
    subtitle: 'Protectores solares • Cremas faciales • Hidratación',
    ctaLabel: 'Ver productos',
    pastelBg: '#fceee8',
    cardTint: '#fff7f3',
    bannerImage: '/images/categories/dermocosmetica.webp',
    group: 'bienestar',
  },
  {
    id: 'mama-y-bebe',
    name: 'Mamá y Bebé',
    shortName: 'Mamá y Bebé',
    subtitle: 'Fórmulas infantiles • Pañales • Accesorios • Cuidado',
    ctaLabel: 'Ver productos',
    pastelBg: '#ebf2fe',
    cardTint: '#f4f7fe',
    bannerImage: '/images/categories/mama-y-bebe.webp',
    group: 'bienestar',
  },
  {
    id: 'primeros-auxilios',
    name: 'Primeros Auxilios',
    shortName: 'Primeros Auxilios',
    subtitle: 'Botiquín • Gasas • Vendas • Antisépticos',
    ctaLabel: 'Ver productos',
    pastelBg: '#fceaea',
    cardTint: '#fff4f4',
    bannerImage: '/images/categories/primeros-auxilios.webp',
    group: 'medicamentos',
  },
  {
    id: 'equipos-medicos',
    name: 'Equipos Médicos',
    shortName: 'Equipos Médicos',
    subtitle: 'Tensiómetros • Termómetros • Oxímetros • Nebulizadores',
    ctaLabel: 'Ver productos',
    pastelBg: '#e7f0fb',
    cardTint: '#f2f7fd',
    bannerImage: '/images/categories/equipos-medicos.webp',
    group: 'medicamentos',
  },
  {
    id: 'nutricion',
    name: 'Nutrición y Deporte',
    shortName: 'Nutrición',
    subtitle: 'Suplementos deportivos • Proteínas • Dietética',
    ctaLabel: 'Ver productos',
    pastelBg: '#eef2fb',
    cardTint: '#f6f8fd',
    bannerImage: '/images/categories/nutricion.webp',
    group: 'bienestar',
  },
  {
    id: 'cuidado-bucal',
    name: 'Cuidado Bucal',
    shortName: 'Cuidado Bucal',
    subtitle: 'Dentífricos • Enjuagues • Cepillos • Cuidado dental',
    ctaLabel: 'Ver productos',
    pastelBg: '#e6f5f9',
    cardTint: '#f2fafc',
    bannerImage: '/images/categories/cuidado-bucal.webp',
    group: 'bienestar',
  },
] as const

const UNIFIED_CATEGORY_SET: ReadonlySet<string> = new Set(UNIFIED_CATEGORY_IDS)

const UNIFIED_CATEGORY_MAP = new Map<string, UnifiedCategoryDefinition>(
  UNIFIED_CATEGORIES.map((category) => [category.id, category]),
)

const ORAL_MED_FORM =
  /\b(comp|compr|comprimido|caps|capsula|tab|tableta|susp|suspension|jarabe|jbe|gotas|gts|amp|ampolla|inyec|inyectable|sobre|sachet|supositorio|ovulo|elixir)\b/

const FIRST_AID_NAME =
  /\b(curita|venda|vendaje|gasa|algodon|esparadrapo|micropore|alcohol|agua oxigenada|povidona|yodo|merthiolate|jeringa|aguja|guante|barbijo|mascarilla|botiquin|aposito)\b/

const ORAL_NAME =
  /\bpasta dental\b|\bcrema dental\b|\bdentifrico\b|\bcepillo\b|\binterdental\b|\bhilo dental\b|\bseda dental\b|\benjuague\b|\bcolutorio\b|\bbucal\b|\bodont|\bdental\b|\bcorega\b|\bfijador\b.*\bdent|\baftisan\b|\bafta|\bgingiv|\bplax\b|\blisterine\b|\bsensodyne\b|\bcolgate\b|\boral[- ]?b\b|\bpepsodent\b|\bkolynos\b|\bclorex\b|\bperioaid\b|\bencias\b|\bprotesis\b/

const ORAL_BRAND =
  /\bcolgate\b|\boral[- ]?b\b|\bsensodyne\b|\blisterine\b|\bpepsodent\b|\bcorega\b|\blacer\b|\bcuraprox\b|\bparodontax\b|\bvitis\b|\bkolynos\b|\baquafresh\b/

const MEDICAL_EQUIP_NAME =
  /\btensiometro|\btermometro|\boximetro|\bpulsioximetro|\bnebulizador|\bglucometro|\btiras? reactivas?|\blanceta|\bestetoscopio|\bfonendoscopio|\baerocamara|\binhalocamara|\bfaja\b|\brodillera\b|\btobillera\b|\bmunequera\b|\bcollarin\b|\bcabestrillo\b|\bbolsa de agua\b|\bbolsa termica\b|\bcompresa (termica|fria|gel)|\baspirador nasal\b|\bprueba de embarazo\b|\btest de embarazo\b|\bevatest\b|\bpredictor\b|\bsaturador\b|\bbalanza\b|\bmuleta|\bbaston\b|\bsilla de ruedas\b|\bortopedic|\bmonitor de presion\b|\bequipo de venoclisis\b|\bcateter\b|\bbranula\b|\bsonda\b|\bbajalengua\b|\bchata\b|\bpatito\b|\borinal\b|\birrigador\b|\bperilla\b/

const MEDICAL_EQUIP_BRAND =
  /\bomron\b|\baccu-?chek\b|\bfreestyle\b|\bbeurer\b|\bmicrolife\b|\bcitizen\b|\brossmax\b|\bcontour\b|\bonetouch\b|\bg-?tech\b|\blittmann\b/

const DERMO_NAME =
  /\bprotector solar\b|\bbloqueador\b|\bfotoprotector\b|\bfps\b|\bspf\b|\bcrema facial\b|\bgel facial\b|\blimpiador facial\b|\bespuma facial\b|\bserum\b|\bagua micelar\b|\bmicelar\b|\bcontorno de ojos\b|\bantiarrugas\b|\bantiedad\b|\bantimanchas\b|\bdespigmentante\b|\bhialuronico\b|\bretinol\b|\bniacinamida\b|\banti ?acne\b|\bacne\b|\bdermolimpiador\b|\bdermocosmet|\bemoliente\b|\bexfoliante\b|\btonico facial\b|\bmascarilla facial\b|\bbalsamo labial\b|\bmanteca de cacao\b|\bcrema hidratante\b|\bcrema nutritiva\b|\bcrema regeneradora\b|\brosa mosqueta\b|\bcrema corporal\b|\blocion corporal\b|\blocion hidratante\b|\bnivea\b|\bbabaria\b|\beucerin\b|\bcerave\b|\bcetaphil\b|\bisdin\b|\bbioderma\b|\bavene\b|\bvichy\b|\bneutrogena\b|\bponds\b|\blubriderm\b|\bcicatricure\b|\basepxia\b|\bbagovit\b|\bbepanthen\b|\bdermasecol\b|\bhinds\b|\bbahia\b|\bumbrella\b|\bsuncare\b|\bheliocare\b|\banthelios\b|\bphotoderm\b|\bvaselina\b|\bcrema de manos\b|\bcrema para manos\b|\bcrema piel\b|\bxicanil\b/

const DERMO_BRAND =
  /\beucerin\b|\bla roche\b|\bbioderma\b|\bisdin\b|\bcetaphil\b|\bcerave\b|\bvichy\b|\bavene\b|\buriage\b|\bsesderma\b|\bheliocare\b|\bneutrogena\b|\bbabaria\b|\bnivea\b|\bponds\b|\bcicatricure\b|\basepxia\b|\blubriderm\b|\baderma\b|\bducray\b|\bmartiderm\b|\bstiefel\b|\bbagovit\b|\bhinds\b/

const REPELLENT_OR_HYGIENE =
  /\brepelente\b|\boff\b|\bshampoo\b|\bchampu\b|\bacondicionador\b|\bdesodorante\b|\bantitranspirante\b|\btalco\b|\btoalla higienica\b|\btoallas higienicas\b|\bprotector diario\b|\btampon\b|\bafeitar\b|\brastrillo\b|\bperfume\b|\bcolonia\b|\btinte\b/

/**
 * Clasifica cada producto de Control Facilito en exactamente UNA de las 9
 * categorías unificadas de Pharma-Wasi, sin duplicar conteos.
 */
export function resolveUnifiedCategoryId(product: Product): UnifiedCategoryId {
  const name = normalizeSearchText(product.name)
  const brandText = normalizeSearchText(
    [product.brand ?? '', product.laboratory].join(' '),
  )
  const isOralMed = ORAL_MED_FORM.test(name)
  const isFirstAid = FIRST_AID_NAME.test(name)
  const base = product.category

  if (!isFirstAid && !isOralMed && (ORAL_NAME.test(name) || ORAL_BRAND.test(brandText))) {
    return 'cuidado-bucal'
  }

  if (
    !isOralMed &&
    !/\b(ml|spray|nasal)\b/.test(name.replace(/aspirador nasal/g, '')) &&
    !/\bcompresa de gasa\b/.test(name) &&
    (MEDICAL_EQUIP_NAME.test(name) || MEDICAL_EQUIP_BRAND.test(brandText))
  ) {
    return 'equipos-medicos'
  }

  if (
    !isOralMed &&
    !isFirstAid &&
    !REPELLENT_OR_HYGIENE.test(name) &&
    base !== 'mama-y-bebe' &&
    base !== 'vitaminas' &&
    base !== 'nutricion' &&
    (DERMO_NAME.test(name) || DERMO_BRAND.test(brandText))
  ) {
    return 'dermocosmetica'
  }

  if (UNIFIED_CATEGORY_SET.has(base)) {
    return base as UnifiedCategoryId
  }

  return 'medicamentos'
}

export function getUnifiedCategoryById(
  id: string,
): UnifiedCategoryDefinition | undefined {
  return UNIFIED_CATEGORY_MAP.get(id)
}

export function countProductsByUnifiedCategory(
  products: Product[],
): Record<UnifiedCategoryId, number> {
  const counts: Record<UnifiedCategoryId, number> = {
    medicamentos: 0,
    vitaminas: 0,
    'cuidado-personal': 0,
    dermocosmetica: 0,
    'mama-y-bebe': 0,
    'primeros-auxilios': 0,
    'equipos-medicos': 0,
    nutricion: 0,
    'cuidado-bucal': 0,
  }

  for (const product of products) {
    const id = resolveUnifiedCategoryId(product)
    counts[id] += 1
  }

  return counts
}
