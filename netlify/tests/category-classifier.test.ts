import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import {
  UNIFIED_CATEGORY_IDS,
  UNIFIED_CATEGORY_SET,
  classifyByKeywords,
  clearCategoryOverrides,
  getCategoryMapData,
  getCategoryOverrides,
  resolveProductCategory,
  resolveProductCategoryWithSource,
  setCategoryOverrides,
} from '../../src/config/categoryClassifier.js'

afterEach(() => {
  clearCategoryOverrides()
})

describe('mapa-categorias.json integrity', () => {
  it('contiene exactamente las 9 categorías oficiales y 1.844 productos válidos', () => {
    const mapData = getCategoryMapData()
    assert.deepEqual([...mapData.categories], [...UNIFIED_CATEGORY_IDS])

    const entries = Object.entries(mapData.byId)
    assert.equal(entries.length, 1844)

    for (const [id, entry] of entries) {
      assert.ok(id.trim().length > 0, `ID vacío encontrado`)
      assert.ok(
        UNIFIED_CATEGORY_SET.has(entry.category),
        `Categoría inválida "${entry.category}" para producto ${id}`,
      )
      assert.ok(
        entry.nameNormalized.trim().length > 0,
        `nameNormalized vacío para producto ${id}`,
      )
    }
  })
})

describe('resolveProductCategoryWithSource — Prioridad 1 (mapa y overrides)', () => {
  it('prioriza mapa-categorias.json sobre la categoría de la API y palabras clave', () => {
    const cases = [
      {
        id: '567645',
        name: 'ABRILAR',
        description: 'Hedera helix. Excipiente: sorbato de potasio.',
        category: 'vitaminas',
        expected: 'medicamentos',
      },
      {
        id: '567646',
        name: 'ABRILAR MENTOLADO',
        description: 'Jarabe libre de alcohol con Hedera helix y mentol.',
        category: 'primeros-auxilios',
        expected: 'medicamentos',
      },
      {
        id: '591199',
        name: 'AEROSAL ADULTOS',
        category: 'medicamentos',
        expected: 'equipos-medicos',
      },
      {
        id: '591200',
        name: 'AEROSAL INFANTIL',
        category: 'mama-y-bebe',
        expected: 'equipos-medicos',
      },
      {
        id: '481400',
        name: 'ACTERIL NEBULIZADOR X 15 ml',
        description: 'Salbutamol solución para nebulizar.',
        category: 'primeros-auxilios',
        expected: 'medicamentos',
      },
      {
        id: '1020233',
        name: 'NIVEA MEN ACTIVE DRY IMPACT X 72HRS',
        category: 'dermocosmetica',
        expected: 'cuidado-personal',
      },
      {
        id: '326745',
        name: 'PLIDAN COMP',
        category: 'nutricion',
        expected: 'medicamentos',
      },
      {
        id: '290131',
        name: 'COLNATUR COMPLEX',
        category: 'medicamentos',
        expected: 'nutricion',
      },
      {
        id: '544613',
        name: 'CREMA HERBAL ALOE 75ML',
        category: 'medicamentos',
        expected: 'cuidado-bucal',
      },
      // Ajustes aprobados por el usuario (14 productos)
      {
        id: '300570',
        name: 'LA REINA OBRERA ADULT.',
        category: 'nutricion',
        expected: 'medicamentos',
      },
      {
        id: '301497',
        name: 'LA REINA OBRERA INFANT.',
        category: 'nutricion',
        expected: 'medicamentos',
      },
      {
        id: '290346',
        name: 'TEST EMBARAZO HCG',
        category: 'equipos-medicos',
        expected: 'mama-y-bebe',
      },
      {
        id: '345169',
        name: 'RECARE HCG PRUEBA DE EMBARAZO',
        category: 'equipos-medicos',
        expected: 'mama-y-bebe',
      },
      {
        id: '550893',
        name: 'FEM TEST PLUS',
        category: 'equipos-medicos',
        expected: 'mama-y-bebe',
      },
      {
        id: '567642',
        name: 'FEM TEST CASSET',
        category: 'equipos-medicos',
        expected: 'mama-y-bebe',
      },
      {
        id: '646630',
        name: 'PRUEBA DE EMBARAZO HCG RECARE',
        category: 'equipos-medicos',
        expected: 'mama-y-bebe',
      },
      {
        id: '684149',
        name: 'TEST DE EMBARAZO CASSET (EGENS)',
        category: 'equipos-medicos',
        expected: 'mama-y-bebe',
      },
      {
        id: '705412',
        name: 'HCG CASSETTE',
        category: 'equipos-medicos',
        expected: 'mama-y-bebe',
      },
      {
        id: '290118',
        name: 'BAGOVITAL INMUNE',
        category: 'vitaminas',
        expected: 'medicamentos',
      },
      {
        id: '429385',
        name: 'BIOGAIA D GOTAS X 5 ML',
        category: 'vitaminas',
        expected: 'medicamentos',
      },
      {
        id: '446392',
        name: 'BAGOVITAL DIGEST x 10 SOBRES',
        category: 'vitaminas',
        expected: 'medicamentos',
      },
      {
        id: '481211',
        name: 'MULTIFLORA  X 14 SACHET',
        category: 'vitaminas',
        expected: 'medicamentos',
      },
      {
        id: '666480',
        name: 'ALMOVAL X 20 g',
        category: 'dermocosmetica',
        expected: 'cuidado-personal',
      },
      // Confirmaciones sin cambios
      {
        id: '362487',
        name: 'BIOCICATRIZANTE 50 GR',
        category: 'medicamentos',
        expected: 'dermocosmetica',
      },
      {
        id: '541126',
        name: 'COCA COLA 300 ML',
        category: 'medicamentos',
        expected: 'nutricion',
      },
      {
        id: '309174',
        name: 'DENTINOX GEL N TBO X 10 g',
        category: 'medicamentos',
        expected: 'cuidado-bucal',
      },
      {
        id: '555651',
        name: 'PYRALVEX SOL TOP FCO X 9 ml',
        category: 'medicamentos',
        expected: 'cuidado-bucal',
      },
    ] as const

    for (const item of cases) {
      const result = resolveProductCategoryWithSource(item)
      assert.equal(result.category, item.expected, `Falló ${item.name}`)
      assert.equal(result.source, 'map-id', `Origen inesperado para ${item.name}`)
    }
  })

  it('da máxima prioridad a overrides de administración en memoria y por parámetro', () => {
    setCategoryOverrides({ '567645': 'nutricion' })
    assert.deepEqual(getCategoryOverrides(), { '567645': 'nutricion' })

    const viaRuntime = resolveProductCategoryWithSource({
      id: '567645',
      name: 'ABRILAR',
      category: 'vitaminas',
    })
    assert.deepEqual(viaRuntime, { category: 'nutricion', source: 'override' })

    const viaParam = resolveProductCategoryWithSource(
      { id: '567645', name: 'ABRILAR', category: 'vitaminas' },
      { '567645': 'cuidado-personal' },
    )
    assert.deepEqual(viaParam, {
      category: 'cuidado-personal',
      source: 'override',
    })

    clearCategoryOverrides()
    assert.equal(resolveProductCategory({ id: '567645', name: 'ABRILAR' }), 'medicamentos')
  })

  it('ignora SKUs en colisión (246246 y 2347980126887) para productos no mapeados', () => {
    const r1 = resolveProductCategoryWithSource({
      id: '999999001',
      code: '246246',
      name: 'PRODUCTO NUEVO SIN PALABRAS CLAVE ALPHA',
      category: 'nutricion',
    })
    assert.notEqual(r1.source, 'map-sku')
    assert.deepEqual(r1, { category: 'nutricion', source: 'api-fallback' })

    const r2 = resolveProductCategoryWithSource({
      id: '999999002',
      barcode: '2347980126887',
      name: 'PRODUCTO NUEVO SIN PALABRAS CLAVE BETA',
      category: 'dermocosmetica',
    })
    assert.notEqual(r2.source, 'map-sku')
    assert.deepEqual(r2, { category: 'dermocosmetica', source: 'api-fallback' })
  })
})

describe('classifyByKeywords & api-fallback — Prioridades 2 y 3 (productos futuros)', () => {
  it('clasifica productos nuevos evitando falsos positivos por excipientes o advertencias', () => {
    const medWithExcipients = resolveProductCategoryWithSource({
      id: '999999101',
      name: 'BRONCOFLEX JARABE NUEVO 120 ML',
      description:
        'Expectorante libre de alcohol. Contiene sorbato de potasio y sabor miel. No usar durante el embarazo y la lactancia.',
      category: 'vitaminas',
    })
    assert.deepEqual(medWithExcipients, {
      category: 'medicamentos',
      source: 'keyword',
    })

    const newMouthwash = resolveProductCategoryWithSource({
      id: '999999102',
      name: 'FRESHMINT ZERO NUEVO',
      description: 'Enjuague bucal sin alcohol ni cloruro de sodio.',
      category: 'primeros-auxilios',
    })
    assert.deepEqual(newMouthwash, {
      category: 'cuidado-bucal',
      source: 'keyword',
    })

    const newNebulizerDrug = resolveProductCategoryWithSource({
      id: '999999103',
      name: 'VENTOAIR NEBULIZADOR GOTAS 20 ML',
      description: 'Salbutamol solución para nebulizar.',
      category: 'equipos-medicos',
    })
    assert.deepEqual(newNebulizerDrug, {
      category: 'medicamentos',
      source: 'keyword',
    })

    const newAdultDiaper = resolveProductCategoryWithSource({
      id: '999999104',
      name: 'CONFORTMAX PANAL ADULTO TALLA G',
      description: 'Protección para incontinencia moderada.',
      category: 'mama-y-bebe',
    })
    assert.deepEqual(newAdultDiaper, {
      category: 'cuidado-personal',
      source: 'keyword',
    })

    assert.equal(
      classifyByKeywords({
        name: 'OXIMETRO DIGITAL PULSO PRO',
        category: 'medicamentos',
      }),
      'equipos-medicos',
    )
    assert.equal(
      classifyByKeywords({
        name: 'WHEY ISOLATE VANILLA 1 KG',
        description: 'Proteína de suero para nutrición deportiva.',
        category: 'medicamentos',
      }),
      'nutricion',
    )
    assert.equal(
      classifyByKeywords({
        name: 'TEST EMBARAZO HCG PLUS NUEVO',
        category: 'equipos-medicos',
      }),
      'mama-y-bebe',
    )
    assert.equal(
      classifyByKeywords({
        name: 'EVATEST DIGITAL',
        category: 'equipos-medicos',
      }),
      'mama-y-bebe',
    )
    assert.equal(
      classifyByKeywords({
        name: 'PROBIOTICO LACTOBACILLUS + VITAMINA D3 NUEVO',
        category: 'vitaminas',
      }),
      'medicamentos',
    )
    assert.equal(
      classifyByKeywords({
        name: 'LA REINA OBRERA FORTE NUEVO',
        category: 'nutricion',
      }),
      'medicamentos',
    )
    assert.equal(
      classifyByKeywords({
        name: 'ALMOVAL LOCION NUEVA',
        category: 'dermocosmetica',
      }),
      'cuidado-personal',
    )
  })

  it('conserva la categoría original de la API cuando no existe en el mapa ni coincide por palabras clave', () => {
    const result = resolveProductCategoryWithSource({
      id: '999999999',
      name: 'ARTICULO GENERICO XYZ 2027',
      description: 'Presentación estándar importada.',
      category: 'cuidado-personal',
    })
    assert.deepEqual(result, {
      category: 'cuidado-personal',
      source: 'api-fallback',
    })

    const unknownApiCategory = resolveProductCategoryWithSource({
      id: '999999998',
      name: 'ARTICULO GENERICO OMEGA 2027',
      category: 'categoria-desconocida',
    })
    assert.deepEqual(unknownApiCategory, {
      category: 'medicamentos',
      source: 'api-fallback',
    })
  })
})
