import type { CategoryInfo, ProductCategoryId } from '@/types'
import './CategoryBar.css'

interface CategoryBarProps {
  categories: CategoryInfo[]
  selectedCategory: ProductCategoryId | 'all'
  counts: Map<ProductCategoryId | 'all', number>
  onSelect: (category: ProductCategoryId | 'all') => void
}

export function CategoryBar({
  categories,
  selectedCategory,
  counts,
  onSelect,
}: CategoryBarProps) {
  const allCount = counts.get('all') ?? 0

  return (
    <div
      className="category-bar"
      role="group"
      aria-label="Filtrar productos por categoría"
    >
      <button
        type="button"
        id="cat-filter-all"
        className={`category-pill ${
          selectedCategory === 'all' ? 'category-pill--active' : ''
        }`}
        aria-pressed={selectedCategory === 'all'}
        onClick={() => onSelect('all')}
      >
        <span>Todas</span>
        <span className="category-pill__count">{allCount}</span>
      </button>

      {categories.map((category) => {
        const isActive = selectedCategory === category.id
        const count = counts.get(category.id) ?? 0
        return (
          <button
            key={category.id}
            type="button"
            id={`cat-filter-${category.id}`}
            className={`category-pill ${isActive ? 'category-pill--active' : ''}`}
            aria-pressed={isActive}
            onClick={() => onSelect(category.id)}
          >
            <span>{category.shortName}</span>
            <span className="category-pill__count">{count}</span>
          </button>
        )
      })}
    </div>
  )
}
