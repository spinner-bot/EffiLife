import type { Category, Workspace } from './models'

/** Historical archives used Life, or the first category in a custom catalog. */
export function catalogDefault(categories: Category[]): string {
  return categories.find(category => category.id === 'life')?.id || categories[0]?.id || ''
}

export function newItemCategory(workspace: Workspace): string {
  return workspace.preferences.defaultCategoryId || catalogDefault(workspace.categories)
}
