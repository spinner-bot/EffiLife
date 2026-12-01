import type { TreeRow } from './tree-projection'
import type { PlanNode } from '../../domain/models'

function searchable(value: string) { return value.normalize('NFKC').toLowerCase() }

export function findPlanTasks(rows: readonly TreeRow[], query: string, unfinished: boolean, limit: number) {
  const words = [...new Set(searchable(query).trim().split(/\s+/u).filter(Boolean))]
  const path: string[] = []
  // Children only need to match the words not already found in their group path.
  const remaining: string[][] = [words]
  const items: { node: PlanNode; path: string; categoryId?: string }[] = []
  let total = 0
  for (const { node, depth, categoryId } of rows) {
    path.length = depth
    const needed = remaining[depth]!
    if (node.kind !== 'task') {
      const title = searchable(node.title)
      remaining[depth + 1] = needed.filter(word => !title.includes(word))
      path.push(node.title)
      continue
    }
    if (unfinished && node.completedAt) continue
    if (needed.length) {
      const text = searchable(node.title + ' ' + node.description)
      if (!needed.every(word => text.includes(word))) continue
    }
    total++
    if (items.length < limit) items.push({ node, path: path.join(' › '), categoryId })
  }
  return { total, items }
}
