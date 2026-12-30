import assert from 'node:assert/strict'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { after, before, describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  cleanSqlDescription,
  parseSqlCatalog,
  parseSqlPrice,
} from '../../scripts/sync-sql-catalog.mjs'
import { handleControlFacilitoRequest } from '../functions/control-facilito.js'
import {
  buildStockMap,
  createSqlCatalogIndex,
  inferPharmacyCategory,
  mapControlFacilitoCatalog,
  mapControlFacilitoCategory,
  mapControlFacilitoProduct,
  parsePriceNumber,
  resolvePricing,
} from '../lib/controlFacilitoMapper.js'
import { INVENTORY_CATALOG_ITEMS } from '../lib/inventoryCatalogData.generated.js'

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(TEST_DIR, '../..')

describe('parsePriceNumber & resolvePricing', () => {
  it('parsea montos numéricos y en texto con punto o coma decimal', () => {
    assert.equal(parsePriceNumber(45.5), 45.5)
    assert.equal(parsePriceNumber('45,50'), 45.5)
    assert.equal(parsePriceNumber('1.250,75'), 1250.75)
    assert.equal(parsePriceNumber('1,250.75'), 1250.75)
    assert.equal(parsePriceNumber('Bs. 32,00'), 32)
    assert.equal(parsePriceNumber(''), null)
    assert.equal(parsePriceNumber(null), null)
    assert.equal(parsePriceNumber('sin precio'), null)
  })

  it('prioriza la lista de precio "Contado" (insensible a mayúsculas) y la sucursal configurada', () => {
    const resolved = resolvePricing(
      {
        id: 1,
        costo: 10,
        costo_unitario: 10,
        precio_menor: 99,
        precios: [
          { nombre: 'Mayorista', precio: '40,00', id_sucursal: 2894 },
          { nombre: 'CONTADO', precio: '52,50', id_sucursal: 9999 },
          { nombre: 'contado', precio: '48,75', id_sucursal: 2894 },
        ],
      },
      { preferredChannel: 'precio_menor', sucursalId: '2894' },
    )

    assert.equal(resolved.price, 48.75)
    assert.match(resolved.source, /contado/i)

    const resolvedList = resolvePricing({
      id: 2,
      precio_menor: 0,
      listas_precios: [
        { tipo_precio: 'Crédito', monto: '30,00' },
        { tipo_precio: 'Contado General', monto: '0' },
        { tipo_precio: 'Contado', monto: '25,40' },
      ],
    })
    assert.equal(resolvedList.price, 25.4)
  })

  it('prioriza precio_contado y precio_menor sobre precio_api/canales y descarta 0/null/vacíos', () => {
    assert.equal(
      resolvePricing({
        precio_contado: '19,90',
        precio_venta: '22,00',
        precio_menor: '25,00',
      }).price,
      19.9,
    )
    const fromMenor = resolvePricing({
      precio_contado: '0',
      precio_venta: '',
      precio_api: '31,25',
      precio_menor: '40,00',
    })
    assert.equal(fromMenor.price, 40)
    assert.equal(fromMenor.source, 'precio_menor')

    const fallbackApi = resolvePricing({
      precio_contado: '0',
      precio_venta: '',
      precio_menor: '0',
      precio_api: '31,25',
    })
    assert.equal(fallbackApi.price, 31.25)
    assert.equal(fallbackApi.source, 'precio_api')
  })

  it('NUNCA usa costo, costo_unitario, costo_unit, precio_mayor ni 4526 (Por Mayor) y omite precio_mall=1 inactivo', () => {
    const resolved = resolvePricing(
      {
        id: 290129,
        costo: 90,
        costo_unitario: 90,
        costo_unit: 90,
        precio_menor: 0,
        precio_mayor: 50,
        precio_autoservicio: 0,
        precio_api: null,
        precio_mall: 1,
        precios: [
          {
            id_sucursal: 2894,
            id_tipo_precio: 4526,
            nombre: 'Por Mayor',
            precio: 48,
          },
        ],
        canales: { tienda_virtual: false },
      },
      { preferredChannel: 'precio_menor', sucursalId: '2894', priceTypeId: '4525' },
    )
    assert.equal(resolved.price, 0)
    assert.equal(resolved.source, 'none')
  })

  it('prioriza id_sucursal=2894 + id_tipo_precio=4525 en arreglos incluso sin campo nombre', () => {
    const resolved = resolvePricing(
      {
        id: 300,
        precios: [
          { id_sucursal: 9999, id_tipo_precio: 4525, precio: '60,00' },
          { id_sucursal: 2894, id_tipo_precio: 4526, nombre: 'Por Mayor', precio: '35,00' },
          { id_sucursal: 2894, id_tipo_precio: 4525, precio: '44,50' },
        ],
        precio_mayor: 35,
      },
      { sucursalId: '2894', priceTypeId: '4525' },
    )
    assert.equal(resolved.price, 44.5)
    assert.equal(resolved.source, 'precios:sucursal:2894:tipo:4525')
  })

  it('soporta formatos de diccionario anidado por sucursal y clave plana de plantilla Control Facilito', () => {
    const fromDict = resolvePricing(
      {
        id: 301,
        precios: {
          '2894': {
            '4525': '38,50',
            '4526': '30,00',
          },
        },
      },
      { sucursalId: '2894', priceTypeId: '4525' },
    )
    assert.equal(fromDict.price, 38.5)
    assert.equal(fromDict.source, 'precios:sucursal:2894:tipo:4525')

    const fromFlat = resolvePricing(
      {
        id: 302,
        'Precio_Sucursal central|2894|Contado|4525': '42,90',
        'Precio_Sucursal central|2894|Por Mayor|4526': '35,00',
        costo_unit: '20,00',
      } as Record<string, unknown>,
      { sucursalId: '2894', priceTypeId: '4525' },
    )
    assert.equal(fromFlat.price, 42.9)
    assert.equal(fromFlat.source, 'flat:sucursal:2894:tipo:4525')
  })
})

describe('controlFacilitoMapper', () => {
  it('mapea categorías canónicas y dinámicas en inglés con respaldo de imagen', () => {
    const meds = mapControlFacilitoCategory({
      id: 10,
      nombre: 'MEDICAMENTOS',
      imagen: '',
    })
    assert.deepEqual(meds, {
      id: 'medicamentos',
      name: 'Medicamentos',
      shortName: 'Medicamentos',
      description: 'Productos de medicamentos disponibles en Pharma-Wasi.',
      image: '/images/cat-medicamentos.jpg',
    })

    const custom = mapControlFacilitoCategory({
      id: 25,
      nombre: 'Ortopedia y Movilidad',
      imagen: 'https://cdn.ejemplo.bo/ortopedia.jpg',
    })
    assert.deepEqual(custom, {
      id: 'ortopedia-y-movilidad',
      name: 'Ortopedia y Movilidad',
      shortName: 'Ortopedia y Movilid…',
      description: 'Productos de ortopedia y movilidad disponibles en Pharma-Wasi.',
      image: 'https://cdn.ejemplo.bo/ortopedia.jpg',
    })
  })

  it('mapea el formato real de Pharma-Wasi (descripcion, codigo EAN-13, marca, subcategoria, url_externa, campos opcionales)', () => {
    const stockMap = buildStockMap([
      { id_producto: 290132, id_almacen: 3577, disponible: 5, cantidad: 5 },
    ])
    const categoryMap = new Map()

    const mapped = mapControlFacilitoProduct(
      {
        id: 290132,
        codigo: '7770102000187',
        codigo_barras: '0',
        nombre: 'CORTYPIREN COMP',
        descripcion: 'Principio activo: Betametasona 0,6 mg.\nAcción: Corticoesteroide.',
        categoria: { id: 1, nombre: null },
        id_subcategoria: 7847,
        unidad: { id: 57, nombre: null, simbolo: null },
        costo: 18.5,
        costo_unitario: 18.5,
        precio_menor: 0,
        precio_mayor: 0,
        precio_mall: 0,
        precio_autoservicio: 0,
        precio_api: null,
        inventariable: true,
        unidades_por_paquete: 1,
        marca: 'BAGO',
        modelo: '',
        origen: '',
        tamano: '0',
        fotos: [],
        url_externa: 'https://www.bago.com.bo/wp-content/uploads/2021/10/Cortypiren.png',
        canales: { tienda_virtual: false, prioridad_tienda: 0 },
      },
      stockMap,
      categoryMap,
      'precio_menor',
      undefined,
      undefined,
      undefined,
      createSqlCatalogIndex([]),
    )

    assert.ok(mapped)
    assert.equal(mapped.id, '290132')
    assert.equal(mapped.code, '7770102000187')
    assert.equal(mapped.barcode, '7770102000187')
    assert.equal(mapped.brand, 'BAGO')
    assert.equal(mapped.laboratory, 'BAGO')
    assert.equal(mapped.category, 'medicamentos')
    assert.equal(mapped.subcategoryId, '7847')
    assert.equal(mapped.subcategory, undefined)
    assert.equal(mapped.model, undefined)
    assert.equal(mapped.expirationDate, undefined)
    assert.equal(mapped.presentation, 'Unidad')
    assert.equal(mapped.trackInventory, true)
    assert.equal(mapped.stock, 5)
    assert.equal(mapped.price, 0)
    assert.match(mapped.shortDescription, /Betametasona/)
    assert.match(mapped.description, /\nAcción: Corticoesteroide\./)
    assert.equal(
      mapped.image,
      'https://www.bago.com.bo/wp-content/uploads/2021/10/Cortypiren.png',
    )
    assert.equal(categoryMap.has('categoria-1'), false)
    assert.equal('costo' in mapped, false)
    assert.equal('costo_unitario' in mapped, false)
  })

  it('mapea subcategoria con nombre, fecha_vencimiento, modelo y stock para no inventariables', () => {
    const { products } = mapControlFacilitoCatalog({
      categoriesRaw: [{ id: 5494, nombre: 'medicamentos', imagen: '' }],
      productsRaw: [
        {
          id: 501,
          codigo: 'INTI-501',
          codigo_barras: '7771234567890',
          nombre: 'Paracetamol 500 mg',
          descripcion: 'Alivio rápido para el dolor y la fiebre.',
          categoria: { id: 5494, nombre: 'medicamentos' },
          subcategoria: { id: 12, nombre: 'Analgésicos' },
          unidad: { id: 2, nombre: 'Caja', simbolo: 'cja' },
          unidades_por_paquete: 20,
          costo: 7.5,
          precio_menor: 15,
          precio_mall: 12,
          marca: 'INTI',
          modelo: 'Tabletas recubiertas',
          fecha_vencimiento: '2027-08-31',
          inventariable: false,
          fotos: ['https://cdn.ejemplo.bo/paracetamol.jpg'],
          canales: { tienda_virtual: true, prioridad_tienda: 1 },
          producto_controlado: false,
        },
      ],
      inventoryRaw: [],
      priceChannel: 'precio_mall',
    })

    assert.equal(products.length, 1)
    const mapped = products[0]
    assert.equal(mapped.price, 12)
    assert.equal(mapped.originalPrice, 15)
    assert.equal(mapped.subcategory, 'Analgésicos')
    assert.equal(mapped.subcategoryId, '12')
    assert.equal(mapped.model, 'Tabletas recubiertas')
    assert.equal(mapped.expirationDate, '2027-08-31')
    assert.equal(mapped.trackInventory, false)
    assert.equal(mapped.stock, 99)
    assert.equal(mapped.presentation, 'Caja x 20')
    assert.equal(mapped.unit, 'cja')
  })

  it('emite console.warn solo una vez para el primer producto con precio 0 sin exponer costo', () => {
    const warnings: unknown[][] = []
    const originalWarn = console.warn
    console.warn = (...args: unknown[]) => {
      warnings.push(args)
    }

    try {
      mapControlFacilitoCatalog({
        categoriesRaw: [],
        productsRaw: [
          {
            id: 1,
            nombre: 'Prod Sin Precio 1',
            costo: 999,
            costo_unitario: 999,
            precio_menor: 0,
            precio_mall: 1,
            canales: { tienda_virtual: false },
          },
          {
            id: 2,
            nombre: 'Prod Sin Precio 2',
            costo: 888,
            precio_menor: 0,
            precio_mall: 0,
          },
        ],
        inventoryRaw: [],
        debug: true,
      })
    } finally {
      console.warn = originalWarn
    }

    assert.equal(warnings.length, 1)
    const serialized = JSON.stringify(warnings[0])
    assert.equal(serialized.includes('Prod Sin Precio 1'), true)
    assert.equal(serialized.includes('"costo"'), false)
    assert.equal(serialized.includes('"costo_unitario"'), false)
    assert.equal(serialized.includes('999'), false)
  })

  it('clasifica automáticamente productos sin categoría real en las 6 categorías de farmacia', () => {
    assert.equal(
      inferPharmacyCategory({
        nombre: 'CLOFENAC B12 FORTE',
        descripcion: 'Vitamina B12 25.000 mg/3ml. Diclofenaco sódico 75mg/3ml.',
        marca: 'BAGO',
      }),
      'medicamentos',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'CITRATO DE MAGNESIO X 60 CAPS', marca: 'ANDINA' }),
      'vitaminas',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'Vitamina C + Zinc Efervescente' }),
      'vitaminas',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'Crema Dental Triple Acción', marca: 'COLGATE' }),
      'cuidado-personal',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'Crema Clarant B3', marca: 'PONDS' }),
      'cuidado-personal',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'Protector Solar FPS 50' }),
      'cuidado-personal',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'Pañales Triple Protección', marca: 'HUGGIES' }),
      'mama-y-bebe',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'Toallitas Húmedas', marca: 'NINET' }),
      'mama-y-bebe',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'OMEGA 3 X 90 CAPS', marca: 'TERBOL' }),
      'nutricion',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'GLUCOSAMIN FRASCO X 350 g' }),
      'nutricion',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'BAGOVITAL INMUNE' }),
      'nutricion',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'Suero Oral de Rehidratación' }),
      'nutricion',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'Jeringa 5 ml', marca: 'NIPRO' }),
      'primeros-auxilios',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'Alcohol 70% 250 ml' }),
      'primeros-auxilios',
    )
    assert.equal(
      inferPharmacyCategory({ nombre: 'Gasa Estéril 10x10' }),
      'primeros-auxilios',
    )
  })

  it('omite categorías basura vacías (UNIDAD/Otros), ordena las canónicas y preserva categorías específicas con productos', () => {
    const withProducts = mapControlFacilitoCatalog({
      categoriesRaw: [
        { id: 5494, nombre: 'medicamentos' },
        { id: 5493, nombre: 'Otros' },
        { id: 8824, nombre: 'UNIDAD' },
        { id: 9999, nombre: 'Equipos Médicos' },
      ],
      productsRaw: [
        { id: 1, nombre: 'CLOFENAC B12 FORTE', categoria: { id: 1, nombre: null } },
        { id: 2, nombre: 'Vitamina C + Zinc', categoria: { id: 1, nombre: null } },
        { id: 3, nombre: 'Protector Solar FPS 50', categoria: { id: 1, nombre: null } },
        { id: 4, nombre: 'Pañales HUGGIES', categoria: { id: 1, nombre: null } },
        { id: 5, nombre: 'OMEGA 3', categoria: { id: 1, nombre: null } },
        { id: 6, nombre: 'Jeringa NIPRO', categoria: { id: 1, nombre: null } },
        { id: 7, nombre: 'Silla de ruedas', categoria: { id: 9999, nombre: 'Equipos Médicos' } },
      ],
      inventoryRaw: [],
    })

    assert.deepEqual(
      withProducts.categories.map((c) => c.id),
      [
        'medicamentos',
        'vitaminas',
        'cuidado-personal',
        'mama-y-bebe',
        'nutricion',
        'primeros-auxilios',
        'equipos-medicos',
      ],
    )
    assert.equal(withProducts.categories[1].name, 'Vitaminas y Defensas')
    assert.equal(withProducts.categories[1].image, '/images/cat-vitaminas.jpg')

    const onlyGenericCategories = mapControlFacilitoCatalog({
      categoriesRaw: [
        { id: 5494, nombre: 'medicamentos' },
        { id: 5493, nombre: 'Otros' },
        { id: 8824, nombre: 'UNIDAD' },
      ],
      productsRaw: [],
      inventoryRaw: [],
    })
    assert.equal(onlyGenericCategories.categories.length, 6)
    assert.deepEqual(
      onlyGenericCategories.categories.map((c) => c.id),
      [
        'medicamentos',
        'vitaminas',
        'cuidado-personal',
        'mama-y-bebe',
        'nutricion',
        'primeros-auxilios',
      ],
    )
  })
})

describe('Netlify/Vercel Function control-facilito', () => {
  let server: http.Server
  let mockBaseUrl = ''
  let lastApiKeyHeader = ''
  let mode: 'ok' | 'unauthorized' | 'error' | 'invalid-cursor-once' = 'ok'
  let invalidCursorTriggered = false
  let recordedProductsUrls: URL[] = []

  const originalEnv = { ...process.env }

  before(async () => {
    server = http.createServer((req, res) => {
      lastApiKeyHeader = String(req.headers['x-cf-api-key'] ?? '')

      if (mode === 'unauthorized') {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: { codigo: 'credencial_invalida' } }))
        return
      }

      if (mode === 'error') {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: { codigo: 'error_interno' } }))
        return
      }

      const reqUrl = new URL(req.url ?? '/', 'http://127.0.0.1')

      if (
        mode === 'invalid-cursor-once' &&
        reqUrl.pathname.endsWith('/productos') &&
        reqUrl.searchParams.get('buscar') === 'ibuprofeno'
      ) {
        recordedProductsUrls.push(reqUrl)
        const cursor = reqUrl.searchParams.get('desde')
        if (cursor === ' opaque+cursor/2== ' && !invalidCursorTriggered) {
          invalidCursorTriggered = true
          res.writeHead(400, { 'Content-Type': 'application/json' })
          res.end(
            JSON.stringify({
              error: {
                codigo: 'parametro_invalido',
                campo: 'desde',
                mensaje: 'Cursor inválido',
              },
            }),
          )
          return
        }

        res.writeHead(200, { 'Content-Type': 'application/json' })
        if (!cursor && !invalidCursorTriggered) {
          res.end(
            JSON.stringify({
              datos: [
                {
                  id: 10,
                  codigo: 'P-010',
                  nombre: 'Ibuprofeno 400 mg',
                  precio_menor: 15,
                  marca: 'Bagó',
                },
              ],
              paginacion: {
                limite: 200,
                siguiente: ' opaque+cursor/2== ',
                hay_mas: true,
              },
            }),
          )
          return
        }

        res.end(
          JSON.stringify({
            datos: [
              {
                id: 10,
                codigo: 'P-010',
                nombre: 'Ibuprofeno 400 mg',
                precio_menor: 15.5,
                marca: 'Bagó',
              },
            ],
            paginacion: { limite: 200, siguiente: null, hay_mas: false },
          }),
        )
        return
      }

      res.writeHead(200, { 'Content-Type': 'application/json' })

      if (reqUrl.pathname.endsWith('/empresa')) {
        res.end(
          JSON.stringify({
            datos: { id: 2322, nombre: 'Pharma-Wasi', nit: '123456789' },
          }),
        )
        return
      }

      if (reqUrl.pathname.endsWith('/categorias')) {
        res.end(
          JSON.stringify({
            datos: [
              { id: 1, nombre: 'Medicamentos', imagen: '' },
              { id: 2, nombre: 'Equipos Médicos', imagen: '' },
            ],
            paginacion: { limite: 200, siguiente: null, hay_mas: false },
          }),
        )
        return
      }

      if (reqUrl.pathname.endsWith('/inventario')) {
        res.end(
          JSON.stringify({
            datos: [
              { id_producto: 1, id_almacen: 1, disponible: 11 },
              { id_producto: 2, id_almacen: 1, disponible: 4 },
            ],
            paginacion: { limite: 200, siguiente: null, hay_mas: false },
          }),
        )
        return
      }

      if (reqUrl.pathname.endsWith('/productos')) {
        const cursor = reqUrl.searchParams.get('desde')
        if (!cursor) {
          res.end(
            JSON.stringify({
              datos: [
                {
                  id: 1,
                  codigo: 'P-001',
                  nombre: 'Ibuprofeno 400 mg',
                  categoria: { id: 1, nombre: 'Medicamentos' },
                  costo: 9.25,
                  costo_unitario: 9.25,
                  costo_unit: 9.25,
                  precio_menor: 22,
                  precio_mall: 18,
                  marca: 'Bagó',
                  fotos: [],
                  canales: { tienda_virtual: true },
                },
              ],
              paginacion: { limite: 200, siguiente: 'cursor-page-2', hay_mas: true },
            }),
          )
          return
        }

        if (cursor === 'cursor-page-2') {
          res.end(
            JSON.stringify({
              datos: [
                {
                  id: 2,
                  codigo: 'P-002',
                  nombre: 'Tensiómetro Digital',
                  categoria: { id: 2, nombre: 'Equipos Médicos' },
                  costo: 140,
                  precio_menor: 0,
                  precio_mall: 0,
                  marca: 'Omron',
                  fotos: ['https://cdn.ejemplo.bo/tensiometro.jpg'],
                  canales: { tienda_virtual: false },
                },
              ],
              paginacion: { limite: 200, siguiente: null, hay_mas: false },
            }),
          )
          return
        }
      }

      res.end(JSON.stringify({ datos: [], paginacion: { hay_mas: false } }))
    })

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve())
    })
    const address = server.address()
    assert.ok(address && typeof address === 'object')
    mockBaseUrl = `http://127.0.0.1:${address.port}/API_REST/api/v1`
  })

  after(async () => {
    process.env = originalEnv
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()))
    })
  })

  it('devuelve 503 con arreglos vacíos si falta CONTROL_FACILITO_API_KEY', async () => {
    delete process.env.CONTROL_FACILITO_API_KEY
    delete process.env.CONTROLFACILITOAPI
    process.env.CONTROL_FACILITO_BASE_URL = mockBaseUrl

    const response = await handleControlFacilitoRequest(
      new Request('https://pharma-wasi.netlify.app/.netlify/functions/control-facilito'),
    )
    assert.equal(response.status, 503)
    const body = (await response.json()) as {
      products: unknown[]
      categories: unknown[]
      degraded: boolean
    }
    assert.deepEqual(body.products, [])
    assert.deepEqual(body.categories, [])
    assert.equal(body.degraded, true)
  })

  it('pagina con cursor, envía X-CF-Api-Key, oculta costo y soporta CONTROL_FACILITO_PRICE_CHANNEL', async () => {
    mode = 'ok'
    process.env.CONTROL_FACILITO_API_KEY = 'cf_live_test_secret_123'
    process.env.CONTROL_FACILITO_BASE_URL = `${mockBaseUrl}/`
    process.env.CONTROL_FACILITO_PRICE_CHANNEL = 'precio_mall'
    delete process.env.CONTROL_FACILITO_ALMACEN_ID

    const response = await handleControlFacilitoRequest(
      new Request(
        'https://pharma-wasi.netlify.app/.netlify/functions/control-facilito?resource=catalog&debug=1',
      ),
    )

    assert.equal(response.status, 200)
    assert.equal(lastApiKeyHeader, 'cf_live_test_secret_123')

    const text = await response.text()
    assert.equal(text.includes('cf_live_test_secret_123'), false)
    assert.equal(text.includes('"costo"'), false)
    assert.equal(text.includes('"costo_unitario"'), false)
    assert.equal(text.includes('"costo_unit"'), false)

    const body = JSON.parse(text) as {
      products: Array<{ id: string; price: number; originalPrice?: number; stock: number }>
      categories: Array<{ id: string }>
      debug?: {
        sucursalId?: string
        priceTypeId?: string
        empresa?: { id: number; nombre: string } | null
        categoryBreakdown?: Record<string, number>
        zeroPriceCount: number
        firstZeroPriceRaw: { id: number } | null
      }
      meta: { productCount: number; categoryCount: number }
    }
    assert.equal(body.products.length, 2)
    assert.equal(body.categories.length, 2)
    assert.equal(body.meta.productCount, 2)
    assert.equal(body.products[0].price, 18)
    assert.equal(body.products[0].originalPrice, 22)
    assert.equal(body.products[0].stock, 11)
    assert.equal(body.products[1].stock, 4)
    assert.equal(body.debug?.sucursalId, '2894')
    assert.equal(body.debug?.priceTypeId, '4525')
    assert.deepEqual(body.debug?.empresa, {
      id: 2322,
      nombre: 'Pharma-Wasi',
      nit: '123456789',
    })
    assert.deepEqual(body.debug?.categoryBreakdown, {
      medicamentos: 1,
      'equipos-medicos': 1,
    })
    assert.equal(body.debug?.zeroPriceCount, 1)
    assert.equal(body.debug?.firstZeroPriceRaw?.id, 2)
  })

  it('soporta ?resource=categories y ?resource=products por separado', async () => {
    mode = 'ok'
    process.env.CONTROL_FACILITO_API_KEY = 'cf_live_test_secret_123'
    process.env.CONTROL_FACILITO_BASE_URL = mockBaseUrl
    delete process.env.CONTROL_FACILITO_PRICE_CHANNEL

    const catRes = await handleControlFacilitoRequest(
      new Request(
        'https://pharma-wasi.netlify.app/.netlify/functions/control-facilito?resource=categories',
      ),
    )
    const catBody = (await catRes.json()) as { products: unknown[]; categories: unknown[] }
    assert.equal(catRes.status, 200)
    assert.equal(catBody.products.length, 0)
    assert.equal(catBody.categories.length, 2)

    const prodRes = await handleControlFacilitoRequest(
      new Request(
        'https://pharma-wasi.netlify.app/.netlify/functions/control-facilito?resource=products',
      ),
    )
    const prodBody = (await prodRes.json()) as {
      products: Array<{ price: number }>
      categories: unknown[]
    }
    assert.equal(prodRes.status, 200)
    assert.equal(prodBody.products.length, 2)
    assert.equal(prodBody.products[0].price, 22)
    assert.equal(prodBody.categories.length, 0)
  })

  it('degrada a arreglos vacíos sin filtrar la API key cuando Control Facilito responde 401 o 500', async () => {
    process.env.CONTROL_FACILITO_API_KEY = 'cf_live_super_secret_xyz'
    process.env.CONTROL_FACILITO_BASE_URL = mockBaseUrl

    for (const failureMode of ['unauthorized', 'error'] as const) {
      mode = failureMode
      const response = await handleControlFacilitoRequest(
        new Request(
          'https://pharma-wasi.netlify.app/.netlify/functions/control-facilito',
        ),
      )
      assert.equal(response.status, 502)
      const text = await response.text()
      assert.equal(text.includes('cf_live_super_secret_xyz'), false)
      const body = JSON.parse(text) as {
        products: unknown[]
        categories: unknown[]
        degraded: boolean
      }
      assert.deepEqual(body.products, [])
      assert.deepEqual(body.categories, [])
      assert.equal(body.degraded, true)
    }
  })

  it('envía buscar/id_categoria, reenvía el cursor opaco tal cual y reinicia una vez ante 400 parametro_invalido en desde', async () => {
    mode = 'invalid-cursor-once'
    invalidCursorTriggered = false
    recordedProductsUrls = []
    process.env.CONTROL_FACILITO_API_KEY = 'cf_live_test_secret_123'
    process.env.CONTROL_FACILITO_BASE_URL = mockBaseUrl
    delete process.env.CONTROL_FACILITO_PRICE_CHANNEL

    const response = await handleControlFacilitoRequest(
      new Request(
        'https://pharma-wasi.netlify.app/.netlify/functions/control-facilito?resource=products&buscar=ibuprofeno&id_categoria=5494',
      ),
    )

    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.equal(recordedProductsUrls.length, 3)
    assert.equal(recordedProductsUrls[0].searchParams.get('desde'), null)
    assert.equal(recordedProductsUrls[0].searchParams.get('limite'), '200')
    assert.equal(recordedProductsUrls[0].searchParams.get('buscar'), 'ibuprofeno')
    assert.equal(recordedProductsUrls[0].searchParams.get('id_categoria'), '5494')
    assert.equal(
      recordedProductsUrls[1].searchParams.get('desde'),
      ' opaque+cursor/2== ',
    )
    assert.equal(recordedProductsUrls[2].searchParams.get('desde'), null)

    const body = (await response.json()) as {
      products: Array<{ id: string; price: number }>
    }
    assert.equal(body.products.length, 1)
    assert.equal(body.products[0].id, '10')
    assert.equal(body.products[0].price, 15.5)
  })

  it('rechaza métodos distintos de GET con 405', async () => {
    const response = await handleControlFacilitoRequest(
      new Request('https://pharma-wasi.netlify.app/.netlify/functions/control-facilito', {
        method: 'POST',
      }),
    )
    assert.equal(response.status, 405)
  })
})

describe('SQL catalog parser, matching & security', () => {
  it('parsea precios, decodifica escapes/acentos y descarta costos y precios al por mayor', () => {
    assert.equal(parseSqlPrice('Bs. 18,50'), 18.5)
    assert.equal(parseSqlPrice('1.250,40'), 1250.4)
    assert.equal(parseSqlPrice('0.00'), null)
    assert.equal(parseSqlPrice('-10'), null)
    assert.equal(parseSqlPrice('NULL'), null)

    assert.equal(
      cleanSqlDescription("Línea 1\\nNiño  con  \\'comillas\\'   \\r\\nLínea 2"),
      "Línea 1\nNiño con 'comillas'\nLínea 2",
    )

    const sampleSql = `
      INSERT INTO \`Table\` (\`id\`,\`Código\`,\`Nombre\`,\`Descripción\`,\`costo_unitario\`,\`Precio_Sucursal central|2894|Por Mayor|4526\`,\`Precio\`) VALUES
      ('101','00123','Jarabe Niño','Alivia la tos.\\nCon \\'miel\\' y propóleo.','5.00','14.00','18,50'),
      ('102','00456','Producto Cero','Solo descripción válida','2.00','8.00','0.00'),
      ('103','00789','Sin Nada','',NULL,'5.00','NULL');
    `
    const parsed = parseSqlCatalog(sampleSql)
    assert.equal(parsed.stats.totalRows, 3)
    assert.equal(parsed.stats.keptRows, 2)
    assert.equal(parsed.stats.skippedRows, 1)
    assert.equal(parsed.stats.validPriceCount, 1)
    assert.equal(parsed.stats.descriptionCount, 2)
    assert.ok(parsed.columnsIgnored.includes('costo_unitario'))
    assert.ok(
      parsed.columnsIgnored.includes('Precio_Sucursal central|2894|Por Mayor|4526'),
    )
    assert.equal(parsed.items[0].price, 18.5)
    assert.equal(
      parsed.items[0].description,
      "Alivia la tos.\nCon 'miel' y propóleo.",
    )
    assert.equal('costo_unitario' in parsed.items[0], false)
    assert.equal(parsed.items[1].price, undefined)
  })

  it('cruza en orden id -> codigo/barras (con ceros a la izquierda y desambiguación) -> nombre normalizado', () => {
    const sqlEntries = [
      { id: '900', code: 'SKU-ID', name: 'Match por ID', price: 21, description: 'Desc ID' },
      { code: '123456', name: 'AXION 20 mg', price: 19, description: 'Desc SQL AXION' },
      { code: '6949520300525', name: 'PAÑAL CARIÑOSITO "RN" PAQUETE', price: 31 },
      { code: '6949520300525', name: 'PAÑAL CARIÑOSITO "RN" x UNIDAD', price: 2 },
      { code: '345698790123789', name: 'Cefotaxima 1G SAPHI', price: 16 },
      { code: '345698790123789', name: 'Omeprazol 40MG SAPHI', price: 26 },
      { code: 'OTHER-9', name: 'Ácido Fólico 5 MG', price: 12.5, description: 'Desc SQL Fólico' },
    ]

    const { products } = mapControlFacilitoCatalog({
      categoriesRaw: [],
      inventoryRaw: [],
      sqlCatalogEntries: sqlEntries,
      productsRaw: [
        // Tier 1: ID
        { id: 900, codigo: 'DISTINTO', nombre: 'Otro', precio_menor: 0, descripcion: 'Desc API' },
        // Tier 2: codigo con ceros a la izquierda + prioridad API cuando precio_menor > 0
        { id: 1, codigo: '000123456', nombre: 'AXION', precio_menor: 25, descripcion: 'Desc API' },
        // Tier 2: código duplicado desambiguado por nombre
        { id: 2, codigo: '6949520300525', nombre: 'PAÑAL CARIÑOSITO "RN" x UNIDAD', precio_menor: 0 },
        // Tier 2: código duplicado SIN coincidencia de nombre => no asignar precio erróneo
        { id: 3, codigo: '345698790123789', nombre: 'Ceftriaxona 1G SAPHI', precio_menor: 0, costo: 5, precio_mayor: 10, precio_mall: 1, canales: { tienda_virtual: false } },
        // Tier 3: nombre normalizado sin acentos ni espacios dobles
        { id: 4, codigo: 'XYZ', nombre: 'ACIDO  FOLICO   5 mg', precio_menor: 0 },
      ],
    })

    const byId = new Map(products.map((p) => [p.id, p]))
    // ID match: SQL price fallback + SQL description wins over API description
    assert.equal(byId.get('900')?.price, 21)
    assert.equal(byId.get('900')?.description, 'Desc ID')
    // Live API precio_menor > 0 overrides SQL price, while SQL description still wins
    assert.equal(byId.get('1')?.price, 25)
    assert.equal(byId.get('1')?.description, 'Desc SQL AXION')
    // Duplicate code disambiguated correctly
    assert.equal(byId.get('2')?.price, 2)
    // Shared dummy code with mismatched name stays at 0 (never mispriced or using cost/wholesale/mall=1)
    assert.equal(byId.get('3')?.price, 0)
    // Normalized name fallback
    assert.equal(byId.get('4')?.price, 12.5)
    assert.equal(byId.get('4')?.description, 'Desc SQL Fólico')
  })

  it('conserva descripción de Control Facilito cuando la del SQL está vacía', () => {
    const { products } = mapControlFacilitoCatalog({
      categoriesRaw: [],
      inventoryRaw: [],
      sqlCatalogEntries: [{ code: '7771', name: 'Item Uno', price: 17.5 }],
      productsRaw: [
        { id: 7771, codigo: '7771', nombre: 'Item Uno', descripcion: 'Desc desde API', precio_menor: 0 },
      ],
    })
    assert.equal(products[0].price, 17.5)
    assert.equal(products[0].description, 'Desc desde API')
  })

  it('verifica integridad de inventoryCatalogData.json e INVENTORY_CATALOG_ITEMS sin costos', () => {
    const jsonPath = path.join(REPO_ROOT, 'src', 'data', 'inventoryCatalogData.json')
    const rawJson = fs.readFileSync(jsonPath, 'utf8')
    const parsed = JSON.parse(rawJson) as {
      items: Array<Record<string, unknown>>
      columnsIgnored: string[]
    }

    assert.ok(INVENTORY_CATALOG_ITEMS.length > 1700)
    assert.equal(parsed.items.length, INVENTORY_CATALOG_ITEMS.length)
    assert.equal(rawJson.includes('"costo"'), false)
    assert.equal(rawJson.includes('"costo_unitario"'), false)
    assert.equal(rawJson.includes('"costo_unit"'), false)

    for (const item of INVENTORY_CATALOG_ITEMS) {
      if (item.price !== undefined) {
        assert.ok(typeof item.price === 'number' && item.price > 0)
      }
      assert.equal('costo' in item, false)
      assert.equal('costo_unitario' in item, false)
      assert.equal('costo_unit' in item, false)
    }
  })
})
