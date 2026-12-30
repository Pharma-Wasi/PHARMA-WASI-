import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const REPO_ROOT = path.resolve(__dirname, '..')

const JSON_OUTPUT_PATH = path.join(REPO_ROOT, 'src', 'data', 'inventoryCatalogData.json')
const TS_OUTPUT_PATH = path.join(
  REPO_ROOT,
  'netlify',
  'lib',
  'inventoryCatalogData.generated.ts',
)

function stripAccents(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function normalizeHeader(value) {
  return stripAccents(String(value ?? ''))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseSqlPrice(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? Number(value.toFixed(2)) : null
  }
  if (typeof value !== 'string') return null

  let cleaned = value
    .trim()
    .replace(/^(?:bs\.?|bob|\$)\s*/i, '')
    .replace(/\s+/g, '')

  if (!cleaned || /^null$/i.test(cleaned) || !/^-?[\d.,]+$/.test(cleaned)) {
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
  if (!Number.isFinite(parsed) || parsed <= 0) return null
  return Number(parsed.toFixed(2))
}

export function cleanSqlDescription(value) {
  if (typeof value !== 'string') return ''
  let text = value

  // Normalize literal escaped sequences if any remained double-escaped in SQL text
  text = text
    .replaceAll('\\r\\n', '\n')
    .replaceAll('\\n', '\n')
    .replaceAll('\\r', '\n')
    .replaceAll('\\t', ' ')
    .replaceAll("\\'", "'")
    .replaceAll('\\"', '"')
    .replaceAll('\\\\', '\\')
    .replaceAll('\r\n', '\n')
    .replaceAll('\r', '\n')

  const cleanedLines = text
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line, index, arr) => line.length > 0 || (index > 0 && arr[index - 1].length > 0))

  return cleanedLines.join('\n').trim()
}

function unescapeSqlString(raw) {
  let out = ''
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i]
    if (ch === '\\' && i + 1 < raw.length) {
      const nxt = raw[i + 1]
      if (nxt === 'n') {
        out += '\n'
      } else if (nxt === 'r') {
        out += '\r'
      } else if (nxt === 't') {
        out += '\t'
      } else if (nxt === '0') {
        // strip NUL bytes
      } else if (nxt === "'" || nxt === '"' || nxt === '\\') {
        out += nxt
      } else {
        out += `\\${nxt}`
      }
      i += 1
    } else if (ch === "'" && i + 1 < raw.length && raw[i + 1] === "'") {
      out += "'"
      i += 1
    } else {
      out += ch
    }
  }
  return out
}

function isForbiddenColumn(normalizedHeader) {
  return (
    !normalizedHeader ||
    normalizedHeader.includes('costo') ||
    normalizedHeader.includes('compra') ||
    normalizedHeader.includes('mayor') ||
    normalizedHeader.includes('mayorista') ||
    /(?:^|\D)4526(?:\D|$)/.test(normalizedHeader)
  )
}

function classifyColumns(headers) {
  const roleIndices = {
    id: -1,
    code: -1,
    barcode: -1,
    name: -1,
    description: -1,
    price: -1,
  }
  const usedColumns = []
  const ignoredColumns = []
  let priceScore = -1

  for (let idx = 0; idx < headers.length; idx += 1) {
    const rawHeader = headers[idx] ?? ''
    const norm = normalizeHeader(rawHeader)
    const displayLabel = rawHeader.trim() || `(columna ${idx + 1} vacía)`

    if (isForbiddenColumn(norm)) {
      ignoredColumns.push(displayLabel)
      continue
    }

    if (
      roleIndices.id === -1 &&
      (norm === 'id' || norm === 'id_producto' || norm === 'producto_id' || norm === 'id producto')
    ) {
      roleIndices.id = idx
      usedColumns.push({ column: displayLabel, role: 'id' })
      continue
    }

    if (
      roleIndices.barcode === -1 &&
      (norm === 'codigo_barras' ||
        norm === 'codigo de barras' ||
        norm === 'codigo_de_barras' ||
        norm === 'ean' ||
        norm === 'barcode')
    ) {
      roleIndices.barcode = idx
      usedColumns.push({ column: displayLabel, role: 'barcode' })
      continue
    }

    if (
      roleIndices.code === -1 &&
      (norm === 'codigo' || norm === 'codigo_interno' || norm === 'codigo interno' || norm === 'sku')
    ) {
      roleIndices.code = idx
      usedColumns.push({ column: displayLabel, role: 'code' })
      continue
    }

    if (
      roleIndices.name === -1 &&
      (norm === 'nombre' || norm === 'producto' || norm === 'nombre_producto' || norm === 'nombre producto')
    ) {
      roleIndices.name = idx
      usedColumns.push({ column: displayLabel, role: 'name' })
      continue
    }

    if (
      roleIndices.description === -1 &&
      (norm === 'descripcion' || norm === 'detalle' || norm === 'desc')
    ) {
      roleIndices.description = idx
      usedColumns.push({ column: displayLabel, role: 'description' })
      continue
    }

    let candidatePriceScore = -1
    if (/(?:^|\D)4525(?:\D|$)/.test(norm) || norm.includes('contado')) {
      candidatePriceScore = 4
    } else if (norm === 'precio_menor' || norm === 'precio menor') {
      candidatePriceScore = 3
    } else if (norm === 'precio_venta' || norm === 'precio venta') {
      candidatePriceScore = 2
    } else if (norm === 'precio') {
      candidatePriceScore = 1
    }

    if (candidatePriceScore > priceScore) {
      if (roleIndices.price !== -1) {
        const prevIdx = usedColumns.findIndex((item) => item.role === 'price')
        if (prevIdx !== -1) {
          ignoredColumns.push(usedColumns[prevIdx].column)
          usedColumns.splice(prevIdx, 1)
        }
      }
      roleIndices.price = idx
      priceScore = candidatePriceScore
      usedColumns.push({ column: displayLabel, role: 'price' })
      continue
    }

    ignoredColumns.push(displayLabel)
  }

  return { roleIndices, usedColumns, ignoredColumns }
}

function parseColumnList(rawList) {
  const cols = []
  let i = 0
  const len = rawList.length

  while (i < len) {
    while (i < len && /\s/.test(rawList[i])) i += 1
    if (i >= len) break

    const quote = rawList[i]
    if (quote === '`' || quote === '"' || quote === "'") {
      i += 1
      let col = ''
      while (i < len) {
        const ch = rawList[i]
        if (ch === quote) {
          if (i + 1 < len && rawList[i + 1] === quote) {
            col += quote
            i += 2
          } else {
            i += 1
            break
          }
        } else {
          col += ch
          i += 1
        }
      }
      cols.push(col)
    } else {
      const start = i
      while (i < len && rawList[i] !== ',') i += 1
      cols.push(rawList.slice(start, i).trim())
    }

    while (i < len && /\s/.test(rawList[i])) i += 1
    if (i < len && rawList[i] === ',') i += 1
  }

  return cols
}

function parseInsertTuples(sqlText, startIndex) {
  const rows = []
  let i = startIndex
  const n = sqlText.length

  while (i < n) {
    while (i < n && (sqlText[i] === ' ' || sqlText[i] === '\t' || sqlText[i] === '\r' || sqlText[i] === '\n' || sqlText[i] === ',')) {
      i += 1
    }
    if (i >= n || sqlText[i] === ';') {
      i += 1
      break
    }
    if (sqlText[i] !== '(') {
      break
    }

    i += 1
    const row = []

    while (i < n) {
      while (i < n && (sqlText[i] === ' ' || sqlText[i] === '\t' || sqlText[i] === '\r' || sqlText[i] === '\n')) {
        i += 1
      }

      if (i < n && sqlText[i] === "'") {
        i += 1
        let rawStr = ''
        while (i < n) {
          const ch = sqlText[i]
          if (ch === '\\' && i + 1 < n) {
            rawStr += ch + sqlText[i + 1]
            i += 2
          } else if (ch === "'") {
            if (i + 1 < n && sqlText[i + 1] === "'") {
              rawStr += "''"
              i += 2
            } else {
              i += 1
              break
            }
          } else {
            rawStr += ch
            i += 1
          }
        }
        row.push(unescapeSqlString(rawStr))
      } else {
        const start = i
        while (i < n && sqlText[i] !== ',' && sqlText[i] !== ')') {
          i += 1
        }
        const token = sqlText.slice(start, i).trim()
        row.push(/^null$/i.test(token) ? null : token)
      }

      while (i < n && (sqlText[i] === ' ' || sqlText[i] === '\t' || sqlText[i] === '\r' || sqlText[i] === '\n')) {
        i += 1
      }

      if (i < n && sqlText[i] === ',') {
        i += 1
      } else if (i < n && sqlText[i] === ')') {
        i += 1
        break
      } else {
        break
      }
    }

    rows.push(row)
  }

  return { rows, nextIndex: i }
}

export function parseSqlCatalog(sqlText) {
  const items = []
  const usedColumnsMap = new Map()
  const ignoredColumnsSet = new Set()
  let totalRows = 0
  let skippedRows = 0
  let validPriceCount = 0
  let descriptionCount = 0

  const insertPattern = /INSERT\s+INTO\s+(?:`[^`]+`|"[^"]+"|[^\s(]+)\s*\(([^)]*)\)\s*VALUES\s*/gi
  let match

  while ((match = insertPattern.exec(sqlText)) !== null) {
    const headers = parseColumnList(match[1])
    const { roleIndices, usedColumns, ignoredColumns } = classifyColumns(headers)

    for (const u of usedColumns) {
      usedColumnsMap.set(`${u.role}:${u.column}`, u)
    }
    for (const ig of ignoredColumns) {
      ignoredColumnsSet.add(ig)
    }

    const { rows, nextIndex } = parseInsertTuples(sqlText, match.index + match[0].length)
    insertPattern.lastIndex = nextIndex

    for (const row of rows) {
      totalRows += 1

      const rawId = roleIndices.id >= 0 ? row[roleIndices.id] : null
      const rawCode = roleIndices.code >= 0 ? row[roleIndices.code] : null
      const rawBarcode = roleIndices.barcode >= 0 ? row[roleIndices.barcode] : null
      const rawName = roleIndices.name >= 0 ? row[roleIndices.name] : null
      const rawDesc = roleIndices.description >= 0 ? row[roleIndices.description] : null
      const rawPrice = roleIndices.price >= 0 ? row[roleIndices.price] : null

      const id = rawId !== null && String(rawId).trim() ? String(rawId).trim() : undefined
      const code =
        rawCode !== null && String(rawCode).trim() && String(rawCode).trim() !== '0'
          ? String(rawCode).trim()
          : undefined
      const barcode =
        rawBarcode !== null &&
        String(rawBarcode).trim() &&
        String(rawBarcode).trim() !== '0'
          ? String(rawBarcode).trim()
          : undefined
      const name = rawName !== null ? String(rawName).replace(/\s+/g, ' ').trim() : ''
      const description = rawDesc !== null ? cleanSqlDescription(String(rawDesc)) : ''
      const price = parseSqlPrice(rawPrice)

      if (price === null && !description) {
        skippedRows += 1
        continue
      }

      const entry = { name }
      if (id) entry.id = id
      if (code) entry.code = code
      if (barcode) entry.barcode = barcode
      if (price !== null) {
        entry.price = price
        validPriceCount += 1
      }
      if (description) {
        entry.description = description
        descriptionCount += 1
      }

      items.push(entry)
    }
  }

  return {
    columnsUsed: Array.from(usedColumnsMap.values()),
    columnsIgnored: Array.from(ignoredColumnsSet),
    stats: {
      totalRows,
      keptRows: items.length,
      skippedRows,
      validPriceCount,
      descriptionCount,
    },
    items,
  }
}

function generateTsModule(items) {
  const serialized = JSON.stringify(items, null, 2)
  return `// Archivo generado automáticamente por scripts/sync-sql-catalog.mjs
// Contiene únicamente datos públicos (sin costos ni precios al por mayor).
// Para regenerar: npm run sync-prices -- ruta/al/archivo.sql

export interface SqlCatalogEntry {
  id?: string
  code?: string
  barcode?: string
  name: string
  price?: number
  description?: string
}

export const INVENTORY_CATALOG_ITEMS: ReadonlyArray<SqlCatalogEntry> = ${serialized}
`
}

function runCli() {
  const sqlArg = process.argv[2] ?? process.env.SQL_CATALOG_PATH ?? ''
  if (!sqlArg) {
    console.error(
      'Uso: npm run sync-prices -- <ruta-al-archivo.sql>\n' +
        'También puedes definir SQL_CATALOG_PATH.',
    )
    process.exit(1)
  }

  const sqlPath = path.resolve(sqlArg)
  if (!fs.existsSync(sqlPath)) {
    console.error(`No se encontró el archivo SQL: ${sqlPath}`)
    process.exit(1)
  }

  const sqlText = fs.readFileSync(sqlPath, 'utf8')
  const parsed = parseSqlCatalog(sqlText)
  const payload = {
    generatedAt: new Date().toISOString(),
    columnsUsed: parsed.columnsUsed,
    columnsIgnored: parsed.columnsIgnored,
    stats: parsed.stats,
    items: parsed.items,
  }

  fs.mkdirSync(path.dirname(JSON_OUTPUT_PATH), { recursive: true })
  fs.mkdirSync(path.dirname(TS_OUTPUT_PATH), { recursive: true })
  fs.writeFileSync(JSON_OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  fs.writeFileSync(TS_OUTPUT_PATH, generateTsModule(parsed.items), 'utf8')

  console.log('Sincronización SQL completada (solo datos públicos):')
  console.log(`  JSON: ${path.relative(REPO_ROOT, JSON_OUTPUT_PATH)}`)
  console.log(`  TS servidor: ${path.relative(REPO_ROOT, TS_OUTPUT_PATH)}`)
  console.log('  Columnas usadas:', parsed.columnsUsed)
  console.log('  Columnas ignoradas:', parsed.columnsIgnored)
  console.log('  Estadísticas:', parsed.stats)
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli()
}
