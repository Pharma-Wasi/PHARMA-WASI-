import assert from 'node:assert/strict'
import http from 'node:http'
import { after, before, describe, it } from 'node:test'
import { handleControlFacilitoRequest } from '../functions/control-facilito.ts'
import {
  buildStockMap,
  mapControlFacilitoCatalog,
  mapControlFacilitoCategory,
  mapControlFacilitoProduct,
} from '../lib/controlFacilitoMapper.ts'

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

  it('mapea producto de español a inglés, prioriza precio_mall, calcula originalPrice y excluye costo', () => {
    const stockMap = buildStockMap([
      { id_producto: 501, id_almacen: 2, disponible: 14, cantidad: 20 },
      { id_producto: 501, id_almacen: 3, disponible: 5, cantidad: 5 },
    ])
    const categoryMap = new Map()

    const mapped = mapControlFacilitoProduct(
      {
        id: 501,
        codigo: 'INTI-501',
        codigo_barras: '7771234567890',
        nombre: 'Paracetamol 500 mg',
        descripcion: 'Alivio rápido para el dolor y la fiebre.',
        categoria: { id: 1, nombre: 'Medicamentos' },
        unidad: { id: 2, nombre: 'Caja', simbolo: 'cja' },
        unidades_por_paquete: 20,
        costo: 7.5,
        precio_menor: 15,
        precio_mall: 12,
        marca: 'INTI',
        modelo: 'Paracetamol',
        fotos: ['https://cdn.ejemplo.bo/paracetamol.jpg'],
        canales: { tienda_virtual: true, prioridad_tienda: 1 },
        producto_controlado: false,
      },
      stockMap,
      categoryMap,
      'precio_mall',
    )

    assert.ok(mapped)
    assert.equal(mapped.id, '501')
    assert.equal(mapped.code, 'INTI-501')
    assert.equal(mapped.barcode, '7771234567890')
    assert.equal(mapped.name, 'Paracetamol 500 mg')
    assert.equal(mapped.price, 12)
    assert.equal(mapped.originalPrice, 15)
    assert.equal(mapped.stock, 19)
    assert.equal(mapped.laboratory, 'INTI')
    assert.equal(mapped.presentation, 'Caja x 20')
    assert.equal(mapped.unit, 'cja')
    assert.equal(mapped.featured, true)
    assert.equal(mapped.requiresPrescription, false)
    assert.equal(mapped.image, 'https://cdn.ejemplo.bo/paracetamol.jpg')
    assert.equal('costo' in mapped, false)
  })

  it('deriva categorías faltantes y filtra stock por almacén', () => {
    const { products, categories } = mapControlFacilitoCatalog({
      categoriesRaw: [],
      productsRaw: [
        {
          id: 99,
          nombre: 'Vitamina C Efervescente',
          categoria: { id: 7, nombre: 'Vitaminas y Defensas' },
          precio_menor: 45,
          fotos: [],
          costo: 20,
        },
      ],
      inventoryRaw: [
        { id_producto: 99, id_almacen: 1, disponible: 8 },
        { id_producto: 99, id_almacen: 2, disponible: 30 },
      ],
      almacenId: '2',
      priceChannel: 'precio_menor',
    })

    assert.equal(categories.length, 1)
    assert.equal(categories[0].id, 'vitaminas')
    assert.equal(products.length, 1)
    assert.equal(products[0].stock, 30)
    assert.equal(products[0].price, 45)
    assert.equal(products[0].originalPrice, undefined)
    assert.equal(products[0].image, '/images/cat-vitaminas.jpg')
    assert.equal('costo' in products[0], false)
  })
})

describe('Netlify Function control-facilito', () => {
  let server: http.Server
  let mockBaseUrl = ''
  let lastApiKeyHeader = ''
  let mode: 'ok' | 'unauthorized' | 'error' = 'ok'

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
      res.writeHead(200, { 'Content-Type': 'application/json' })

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
                  precio_menor: 240,
                  precio_mall: 240,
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

  it('pagina con cursor, envía X-CF-Api-Key y oculta costo en ?resource=catalog', async () => {
    mode = 'ok'
    process.env.CONTROL_FACILITO_API_KEY = 'cf_live_test_secret_123'
    process.env.CONTROL_FACILITO_BASE_URL = `${mockBaseUrl}/`
    delete process.env.CONTROL_FACILITO_ALMACEN_ID

    const response = await handleControlFacilitoRequest(
      new Request(
        'https://pharma-wasi.netlify.app/.netlify/functions/control-facilito?resource=catalog',
      ),
    )

    assert.equal(response.status, 200)
    assert.equal(lastApiKeyHeader, 'cf_live_test_secret_123')

    const text = await response.text()
    assert.equal(text.includes('cf_live_test_secret_123'), false)
    assert.equal(text.includes('"costo"'), false)

    const body = JSON.parse(text) as {
      products: Array<{ id: string; price: number; originalPrice?: number; stock: number }>
      categories: Array<{ id: string }>
      meta: { productCount: number; categoryCount: number }
    }
    assert.equal(body.products.length, 2)
    assert.equal(body.categories.length, 2)
    assert.equal(body.meta.productCount, 2)
    assert.equal(body.products[0].price, 18)
    assert.equal(body.products[0].originalPrice, 22)
    assert.equal(body.products[0].stock, 11)
    assert.equal(body.products[1].stock, 4)
  })

  it('soporta ?resource=categories y ?resource=products por separado', async () => {
    mode = 'ok'
    process.env.CONTROL_FACILITO_API_KEY = 'cf_live_test_secret_123'
    process.env.CONTROL_FACILITO_BASE_URL = mockBaseUrl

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
    const prodBody = (await prodRes.json()) as { products: unknown[]; categories: unknown[] }
    assert.equal(prodRes.status, 200)
    assert.equal(prodBody.products.length, 2)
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

  it('rechaza métodos distintos de GET con 405', async () => {
    const response = await handleControlFacilitoRequest(
      new Request('https://pharma-wasi.netlify.app/.netlify/functions/control-facilito', {
        method: 'POST',
      }),
    )
    assert.equal(response.status, 405)
  })
})
