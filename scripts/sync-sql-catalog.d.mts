export interface SqlParsedColumnRef {
  column: string
  role: 'id' | 'code' | 'barcode' | 'name' | 'description' | 'price'
}

export interface SqlParsedCatalogItem {
  id?: string
  code?: string
  barcode?: string
  name: string
  price?: number
  description?: string
}

export interface SqlParsedCatalogResult {
  columnsUsed: SqlParsedColumnRef[]
  columnsIgnored: string[]
  stats: {
    totalRows: number
    keptRows: number
    skippedRows: number
    validPriceCount: number
    descriptionCount: number
  }
  items: SqlParsedCatalogItem[]
}

export function parseSqlPrice(value: unknown): number | null
export function cleanSqlDescription(value: unknown): string
export function parseSqlCatalog(sqlText: string): SqlParsedCatalogResult
