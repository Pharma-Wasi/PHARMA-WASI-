import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { handleAdminControlsGet, handleAdminControlsPut } from '../../api/admin/controls.js'
import { handleAdminLogin } from '../../api/admin/login.js'
import { handleAdminLogout } from '../../api/admin/logout.js'
import { handleAdminSession } from '../../api/admin/session.js'
import {
  signSessionToken,
  verifySessionToken,
} from '../../api/admin/_session.js'
import {
  clearCategoryOverrides,
  resolveProductCategoryWithSource,
  setCategoryOverrides,
} from '../../src/config/categoryClassifier.js'
import {
  countPendingControlChanges,
  createDefaultCatalogControls,
  evaluateProductWithControls,
  extractCategoryOverrides,
  filterAndApplyPublicCatalogControls,
  resetProductRuleInControls,
  updateProductRuleInControls,
  validateAndNormalizeCatalogControls,
} from '../../src/config/catalogControls.js'
import type {
  CatalogControlsFile,
  ControllableProductInput,
} from '../../src/config/catalogControls.js'
import {
  bulkResetProductRules,
  bulkSetCategory,
  bulkSetFeatured,
  bulkSetSpecialOffer,
  bulkSetVisibility,
  computeRangeSelection,
} from '../../src/utils/adminBulkActions.js'

const TEST_ENV: NodeJS.ProcessEnv = {
  ADMIN_USERNAME: 'admin-pharma',
  ADMIN_PASSWORD: 'super-secret-password-2026',
  ADMIN_SESSION_SECRET: 'hmac-secret-key-for-tests-only-123456',
  GITHUB_TOKEN: 'ghp_test_token_never_leaked',
  GITHUB_OWNER: 'Pharma-Wasi',
  GITHUB_REPO: 'PHARMA-WASI-',
  GITHUB_BRANCH: 'main',
  GITHUB_CONTROLS_PATH: 'src/data/catalog-controls.json',
  GITHUB_API_BASE_URL: 'https://mock-github.local',
}

afterEach(() => {
  clearCategoryOverrides()
})

function makeSampleProducts(): ControllableProductInput[] {
  return [
    {
      id: '567645',
      name: 'ABRILAR',
      description: 'Expectorante Hedera helix',
      category: 'vitaminas',
      price: 45,
      stock: 5,
      trackInventory: true,
      featured: false,
      image: '/images/cat-vitaminas.jpg',
    },
    {
      id: '290118',
      name: 'BAGOVITAL INMUNE',
      description: 'Probiótico',
      category: 'vitaminas',
      price: 18.5,
      stock: 0,
      trackInventory: true,
      featured: false,
      image: '/images/cat-vitaminas.jpg',
    },
    {
      id: '999001',
      name: 'PRODUCTO SIN PRECIO',
      description: 'Artículo pendiente de precio',
      category: 'cuidado-personal',
      price: 0,
      stock: 10,
      trackInventory: true,
      featured: false,
      image: '/images/cat-cuidado-personal.jpg',
    },
    {
      id: '999002',
      name: 'PARACETAMOL TEST 500 MG',
      description: 'Analgésico y antipirético',
      category: 'nutricion',
      price: 12,
      stock: 20,
      trackInventory: true,
      featured: true,
      image: '/images/cat-nutricion.jpg',
    },
  ]
}

describe('catalogControls — filtrado público y reglas globales', () => {
  it('oculta completamente productos con hidden: true (catálogo, buscador y detalle)', () => {
    const controls = updateProductRuleInControls(
      createDefaultCatalogControls(),
      '567645',
      { hidden: true },
    )
    const visible = filterAndApplyPublicCatalogControls(
      makeSampleProducts(),
      controls,
    )

    assert.equal(visible.find((p) => p.id === '567645'), undefined)
    assert.equal(visible.find((p) => p.name.includes('ABRILAR')), undefined)
    assert.equal(visible.length, 1)
    assert.equal(visible[0]?.id, '999002')
  })

  it('aplica hideZeroStock y hideZeroPrice respetando stockOverride', () => {
    const sample = makeSampleProducts()

    // Reglas globales activas (por defecto): oculta stock 0 y precio 0
    const strictVisible = filterAndApplyPublicCatalogControls(
      sample,
      createDefaultCatalogControls(),
    )
    assert.deepEqual(
      strictVisible.map((p) => p.id).sort(),
      ['567645', '999002'],
    )

    // Forzar stock manual > 0 en producto con stock API 0 -> vuelve a mostrarse
    const withForcedPositive = updateProductRuleInControls(
      createDefaultCatalogControls(),
      '290118',
      { stockOverride: 4, featured: true, specialOffer: true },
    )
    const forcedVisible = filterAndApplyPublicCatalogControls(
      sample,
      withForcedPositive,
    )
    const bagovital = forcedVisible.find((p) => p.id === '290118')
    assert.ok(bagovital)
    assert.equal(bagovital.stock, 4)
    assert.equal(bagovital.featured, true)
    assert.equal(bagovital.specialOffer, true)

    // Forzar stock manual 0 en producto con stock API > 0 -> se oculta por hideZeroStock
    const withForcedZero = updateProductRuleInControls(
      createDefaultCatalogControls(),
      '567645',
      { stockOverride: 0 },
    )
    const afterZeroOverride = filterAndApplyPublicCatalogControls(
      sample,
      withForcedZero,
    )
    assert.equal(afterZeroOverride.find((p) => p.id === '567645'), undefined)

    // Desactivar ambas reglas globales -> muestra stock 0 y precio 0
    const openControls: CatalogControlsFile = {
      ...createDefaultCatalogControls(),
      globalRules: { hideZeroStock: false, hideZeroPrice: false },
    }
    const allVisible = filterAndApplyPublicCatalogControls(sample, openControls)
    assert.equal(allVisible.length, 4)
  })

  it('respeta la prioridad estricta de categorías: catalog-controls > mapa-categorias > keywords > API', () => {
    const controls = updateProductRuleInControls(
      createDefaultCatalogControls(),
      '567645',
      { category: 'cuidado-personal' },
    )
    setCategoryOverrides(extractCategoryOverrides(controls))

    // 1ro: catalog-controls.json gana sobre mapa-categorias.json (567645 en mapa es medicamentos)
    const r1 = resolveProductCategoryWithSource({
      id: '567645',
      name: 'ABRILAR',
      category: 'vitaminas',
    })
    assert.deepEqual(r1, { category: 'cuidado-personal', source: 'override' })

    // evaluateProductWithControls reporta baseCategory = mapa-categorias y effectiveCategory = override
    const evaluated = evaluateProductWithControls(
      {
        id: '567645',
        name: 'ABRILAR',
        category: 'vitaminas',
        price: 45,
        stock: 5,
        featured: false,
      },
      controls,
    )
    assert.equal(evaluated.baseCategory, 'medicamentos')
    assert.equal(evaluated.effectiveCategory, 'cuidado-personal')
    assert.equal(evaluated.categoryModified, true)

    // 2do: mapa-categorias.json gana sobre keywords/API
    const r2 = resolveProductCategoryWithSource({
      id: '290118',
      name: 'BAGOVITAL INMUNE',
      category: 'vitaminas',
    })
    assert.deepEqual(r2, { category: 'medicamentos', source: 'map-id' })

    // 3ro: keywords para producto nuevo no mapeado
    const r3 = resolveProductCategoryWithSource({
      id: '999999991',
      name: 'OXIMETRO DIGITAL NUEVO',
      category: 'medicamentos',
    })
    assert.deepEqual(r3, { category: 'equipos-medicos', source: 'keyword' })

    // 4to: categoría original de la API cuando no coincide con nada
    const r4 = resolveProductCategoryWithSource({
      id: '999999992',
      name: 'ARTICULO SIN COINCIDENCIAS XYZ',
      category: 'dermocosmetica',
    })
    assert.deepEqual(r4, { category: 'dermocosmetica', source: 'api-fallback' })
  })

  it('poda entradas vacías, calcula cambios pendientes y valida errores de esquema', () => {
    const base = createDefaultCatalogControls()
    const edited = updateProductRuleInControls(base, '567645', {
      hidden: true,
      note: '  Revisión  ',
    })
    assert.equal(countPendingControlChanges(base, edited).total, 1)

    // Revertir dejando solo valores vacíos debe eliminar la entrada del objeto products
    const reverted = updateProductRuleInControls(edited, '567645', {
      hidden: false,
      note: '   ',
    })
    assert.equal('567645' in reverted.products, false)
    assert.equal(countPendingControlChanges(base, reverted).total, 0)

    // resetProductRuleInControls elimina la regla completa
    const reset = resetProductRuleInControls(edited, '567645')
    assert.equal(Object.keys(reset.products).length, 0)

    const valid = validateAndNormalizeCatalogControls({
      version: 1,
      globalRules: { hideZeroStock: true, hideZeroPrice: false },
      products: {
        '10': { hidden: false, note: '' },
        '20': { hidden: true, category: 'medicamentos', stockOverride: 3 },
      },
    })
    assert.equal(valid.ok, true)
    if (valid.ok) {
      assert.equal('10' in valid.data.products, false)
      assert.equal(valid.data.products['20']?.stockOverride, 3)
    }

    const badCategory = validateAndNormalizeCatalogControls({
      version: 1,
      products: { '20': { category: 'categoria-falsa' } },
    })
    assert.equal(badCategory.ok, false)

    const badStock = validateAndNormalizeCatalogControls({
      version: 1,
      products: { '20': { stockOverride: -5 } },
    })
    assert.equal(badStock.ok, false)
  })
})

describe('Vercel Serverless /api/admin — sesión firmada y GitHub Contents API', () => {
  it('firma y verifica tokens de sesión y rechaza manipulados o expirados', () => {
    const now = Date.parse('2026-12-31T12:00:00Z')
    const { token } = signSessionToken(
      TEST_ENV.ADMIN_USERNAME!,
      TEST_ENV.ADMIN_SESSION_SECRET!,
      now,
    )

    const valid = verifySessionToken(
      token,
      TEST_ENV.ADMIN_SESSION_SECRET!,
      TEST_ENV.ADMIN_USERNAME!,
      now + 60_000,
    )
    assert.equal(valid.valid, true)

    const tampered = verifySessionToken(
      `${token}x`,
      TEST_ENV.ADMIN_SESSION_SECRET!,
      TEST_ENV.ADMIN_USERNAME!,
      now + 60_000,
    )
    assert.equal(tampered.valid, false)

    const expired = verifySessionToken(
      token,
      TEST_ENV.ADMIN_SESSION_SECRET!,
      TEST_ENV.ADMIN_USERNAME!,
      now + 13 * 60 * 60 * 1000,
    )
    assert.equal(expired.valid, false)
  })

  it('valida login, session y logout con cookie HttpOnly SameSite=Strict', async () => {
    // Login incorrecto -> 401
    const badLogin = await handleAdminLogin(
      new Request('https://pharma-wasi.vercel.app/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin-pharma', password: 'wrong' }),
      }),
      TEST_ENV,
    )
    assert.equal(badLogin.status, 401)
    assert.equal(badLogin.headers.get('set-cookie'), null)

    // Login correcto -> 200 + cookie segura
    const goodLogin = await handleAdminLogin(
      new Request('https://pharma-wasi.vercel.app/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: TEST_ENV.ADMIN_USERNAME,
          password: TEST_ENV.ADMIN_PASSWORD,
        }),
      }),
      TEST_ENV,
    )
    assert.equal(goodLogin.status, 200)
    const setCookie = goodLogin.headers.get('set-cookie') ?? ''
    assert.match(setCookie, /pw_admin_session=/)
    assert.match(setCookie, /HttpOnly/)
    assert.match(setCookie, /SameSite=Strict/)
    assert.match(setCookie, /Secure/)

    const cookiePair = setCookie.split(';')[0] ?? ''

    // Session sin cookie -> 401
    const noSession = await handleAdminSession(
      new Request('https://pharma-wasi.vercel.app/api/admin/session'),
      TEST_ENV,
    )
    assert.equal(noSession.status, 401)

    // Session válida -> 200
    const okSession = await handleAdminSession(
      new Request('https://pharma-wasi.vercel.app/api/admin/session', {
        headers: { Cookie: cookiePair },
      }),
      TEST_ENV,
    )
    assert.equal(okSession.status, 200)
    const sessionJson = (await okSession.json()) as {
      authenticated: boolean
      username: string
    }
    assert.equal(sessionJson.authenticated, true)
    assert.equal(sessionJson.username, TEST_ENV.ADMIN_USERNAME)

    // Logout -> limpia cookie Max-Age=0
    const logoutRes = await handleAdminLogout(
      new Request('https://pharma-wasi.vercel.app/api/admin/logout', {
        method: 'POST',
      }),
      TEST_ENV,
    )
    assert.equal(logoutRes.status, 200)
    assert.match(logoutRes.headers.get('set-cookie') ?? '', /Max-Age=0/)
  })

  it('protege GET/PUT /api/admin/controls, guarda en GitHub Base64 y maneja 409 Conflict', async () => {
    const { token } = signSessionToken(
      TEST_ENV.ADMIN_USERNAME!,
      TEST_ENV.ADMIN_SESSION_SECRET!,
    )
    const cookieHeader = `pw_admin_session=${encodeURIComponent(token)}`

    // Sin sesión -> 401
    const unauthGet = await handleAdminControlsGet(
      new Request('https://pharma-wasi.vercel.app/api/admin/controls'),
      TEST_ENV,
    )
    assert.equal(unauthGet.status, 401)

    let lastPutBody: Record<string, unknown> | null = null
    let shouldConflict = false

    const mockFetch: typeof fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString()
      const method = init?.method ?? 'GET'
      assert.equal(
        new Headers(init?.headers).get('authorization'),
        `Bearer ${TEST_ENV.GITHUB_TOKEN}`,
      )
      assert.ok(url.includes('/repos/Pharma-Wasi/PHARMA-WASI-/contents/'))

      if (method === 'GET') {
        const initialJson = JSON.stringify(createDefaultCatalogControls(), null, 2)
        return new Response(
          JSON.stringify({
            sha: 'sha-initial-123',
            encoding: 'base64',
            content: Buffer.from(initialJson, 'utf8').toString('base64'),
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }

      if (method === 'PUT') {
        if (shouldConflict) {
          return new Response(JSON.stringify({ message: 'Conflict' }), {
            status: 409,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        lastPutBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
        return new Response(
          JSON.stringify({
            content: { sha: 'sha-updated-456' },
            commit: { sha: 'commit-abc789' },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }

      return new Response('Not found', { status: 404 })
    }

    // GET autenticado
    const getRes = await handleAdminControlsGet(
      new Request('https://pharma-wasi.vercel.app/api/admin/controls', {
        headers: { Cookie: cookieHeader },
      }),
      TEST_ENV,
      mockFetch,
    )
    assert.equal(getRes.status, 200)
    const getPayload = (await getRes.json()) as {
      sha: string
      controls: CatalogControlsFile
    }
    assert.equal(getPayload.sha, 'sha-initial-123')
    assert.equal(getPayload.controls.globalRules.hideZeroStock, true)

    // PUT autenticado con poda automática y metadata de auditoría
    const nextControls = updateProductRuleInControls(
      getPayload.controls,
      '567645',
      { hidden: true, category: 'medicamentos', note: 'Prueba admin' },
    )
    const putRes = await handleAdminControlsPut(
      new Request('https://pharma-wasi.vercel.app/api/admin/controls', {
        method: 'PUT',
        headers: {
          Cookie: cookieHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          controls: {
            ...nextControls,
            products: {
              ...nextControls.products,
              'empty-entry': { hidden: false, note: '   ' },
            },
          },
          sha: getPayload.sha,
        }),
      }),
      TEST_ENV,
      mockFetch,
    )
    assert.equal(putRes.status, 200)
    const putJson = (await putRes.json()) as {
      ok: boolean
      sha: string
      commitSha: string
      controls: CatalogControlsFile
    }
    assert.equal(putJson.ok, true)
    assert.equal(putJson.sha, 'sha-updated-456')
    assert.equal(putJson.commitSha, 'commit-abc789')
    assert.equal(putJson.controls.updatedBy, TEST_ENV.ADMIN_USERNAME)
    assert.ok(putJson.controls.updatedAt)
    assert.equal('empty-entry' in putJson.controls.products, false)

    assert.ok(lastPutBody)
    const decodedCommitted = JSON.parse(
      Buffer.from(String(lastPutBody['content']), 'base64').toString('utf8'),
    ) as CatalogControlsFile
    assert.equal(decodedCommitted.products['567645']?.hidden, true)
    assert.equal(lastPutBody['sha'], 'sha-initial-123')

    // PUT con 409 Conflict -> devuelve conflict: true sin filtrar token
    shouldConflict = true
    const conflictRes = await handleAdminControlsPut(
      new Request('https://pharma-wasi.vercel.app/api/admin/controls', {
        method: 'PUT',
        headers: {
          Cookie: cookieHeader,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ controls: nextControls, sha: 'stale-sha' }),
      }),
      TEST_ENV,
      mockFetch,
    )
    assert.equal(conflictRes.status, 409)
    const conflictText = await conflictRes.text()
    assert.match(conflictText, /"conflict":true/)
    assert.equal(conflictText.includes(TEST_ENV.GITHUB_TOKEN!), false)
  })
})

describe('adminBulkActions — acciones en bloque y selección de rango', () => {
  it('oculta y vuelve a mostrar múltiples productos podando entradas vacías', () => {
    const base = createDefaultCatalogControls()
    const hidden = bulkSetVisibility(
      base,
      ['567645', '290118', '567645', '   '],
      true,
      '2026-12-31T10:00:00.000Z',
    )
    assert.equal(hidden.products['567645']?.hidden, true)
    assert.equal(hidden.products['290118']?.hidden, true)
    assert.equal(Object.keys(hidden.products).length, 2)
    assert.equal(countPendingControlChanges(base, hidden).total, 2)

    // Volver a mostrar debe podar entradas sin otras reglas
    const restored = bulkSetVisibility(
      hidden,
      ['567645', '290118'],
      false,
      '2026-12-31T10:05:00.000Z',
    )
    assert.deepEqual(restored.products, {})
    assert.equal(countPendingControlChanges(base, restored).total, 0)

    const validation = validateAndNormalizeCatalogControls(hidden)
    assert.equal(validation.ok, true)
  })

  it('cambia categoría en lote aplicando overrides y podando cuando coincide con la base', () => {
    const base = createDefaultCatalogControls()
    const baseCategories = new Map([
      ['567645', 'medicamentos' as const],
      ['290118', 'medicamentos' as const],
      ['999001', 'cuidado-personal' as const],
    ])

    const updated = bulkSetCategory(
      base,
      ['567645', '999001'],
      'dermocosmetica',
      baseCategories,
      '2026-12-31T10:10:00.000Z',
    )
    assert.equal(updated.products['567645']?.category, 'dermocosmetica')
    assert.equal(updated.products['999001']?.category, 'dermocosmetica')

    // Cambiar 567645 y 999001 a 'medicamentos' poda 567645 (ya es medicamentos en la base) y conserva 999001
    const revertedOne = bulkSetCategory(
      updated,
      ['567645', '999001'],
      'medicamentos',
      baseCategories,
      '2026-12-31T10:15:00.000Z',
    )
    assert.equal('567645' in revertedOne.products, false)
    assert.equal(revertedOne.products['999001']?.category, 'medicamentos')

    const validation = validateAndNormalizeCatalogControls(revertedOne)
    assert.equal(validation.ok, true)
  })

  it('marca, quita y limpia destacado y oferta especial en lote respetando estado base', () => {
    const base = createDefaultCatalogControls()
    const baseFeatured = new Map([
      ['567645', false],
      ['999002', true],
    ])
    const baseOffers = {
      '567645': false,
      '290118': true,
    }

    // Marcar destacado: 567645 se guarda true, 999002 se poda porque ya era true en base
    const markedFeatured = bulkSetFeatured(
      base,
      ['567645', '999002'],
      true,
      baseFeatured,
    )
    assert.equal(markedFeatured.products['567645']?.featured, true)
    assert.equal('999002' in markedFeatured.products, false)

    // Quitar destacado: 567645 se poda porque su base es false; 999002 guarda false explícito
    const removedFeatured = bulkSetFeatured(
      markedFeatured,
      ['567645', '999002'],
      false,
      baseFeatured,
    )
    assert.equal('567645' in removedFeatured.products, false)
    assert.equal(removedFeatured.products['999002']?.featured, false)

    // Limpiar destacado (null) poda ambos
    const clearedFeatured = bulkSetFeatured(
      removedFeatured,
      ['567645', '999002'],
      null,
      baseFeatured,
    )
    assert.deepEqual(clearedFeatured.products, {})

    // Oferta especial: marcar true, quitar false, limpiar null
    const markedOffer = bulkSetSpecialOffer(
      base,
      ['567645', '290118'],
      true,
      baseOffers,
    )
    assert.equal(markedOffer.products['567645']?.specialOffer, true)
    assert.equal('290118' in markedOffer.products, false)

    const removedOffer = bulkSetSpecialOffer(
      markedOffer,
      ['567645', '290118'],
      false,
      baseOffers,
    )
    assert.equal('567645' in removedOffer.products, false)
    assert.equal(removedOffer.products['290118']?.specialOffer, false)

    const clearedOffer = bulkSetSpecialOffer(
      removedOffer,
      ['567645', '290118'],
      null,
      baseOffers,
    )
    assert.deepEqual(clearedOffer.products, {})

    const validation = validateAndNormalizeCatalogControls(removedOffer)
    assert.equal(validation.ok, true)
  })

  it('restablece reglas en lote solo para los productos seleccionados', () => {
    let controls = createDefaultCatalogControls()
    controls = bulkSetVisibility(controls, ['567645', '290118', '999002'], true)
    controls = bulkSetCategory(controls, ['567645', '999002'], 'dermocosmetica')

    const afterReset = bulkResetProductRules(controls, ['567645', '999002'])
    assert.equal('567645' in afterReset.products, false)
    assert.equal('999002' in afterReset.products, false)
    assert.equal(afterReset.products['290118']?.hidden, true)
    assert.equal(countPendingControlChanges(createDefaultCatalogControls(), afterReset).total, 1)
  })

  it('calcula selección de rango hacia adelante, hacia atrás y sin ancla', () => {
    const ordered = ['a', 'b', 'c', 'd', 'e']
    assert.deepEqual(computeRangeSelection(ordered, 'b', 'd'), ['b', 'c', 'd'])
    assert.deepEqual(computeRangeSelection(ordered, 'd', 'b'), ['b', 'c', 'd'])
    assert.deepEqual(computeRangeSelection(ordered, 'c', 'c'), ['c'])
    assert.deepEqual(computeRangeSelection(ordered, null, 'c'), ['c'])
    assert.deepEqual(computeRangeSelection(ordered, 'missing', 'c'), ['c'])
    assert.deepEqual(computeRangeSelection(ordered, 'b', 'outside'), ['outside'])
  })
})
