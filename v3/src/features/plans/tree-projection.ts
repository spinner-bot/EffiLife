import type { Plan, PlanNode } from '../../domain/models'
export interface TreeRow { node: PlanNode; depth: number; categoryId?: string }
export function flattenTree(plan: Plan, collapsed: Set<string>, omitted = new Set<string>()): TreeRow[] {
  const children = new Map<string | null, PlanNode[]>()
  for (const node of plan.nodes) {
    if (node.deletedAt || omitted.has(node.id)) continue
    const siblings = children.get(node.parentId)
    if (siblings) siblings.push(node)
    else children.set(node.parentId, [node])
  }
  const rows: TreeRow[] = [], pending: TreeRow[] = []
  function addChildren(parentId: string | null, depth: number, inherited?: string) {
    const siblings = children.get(parentId)
    if (!siblings) return
    siblings.sort((a, b) => a.order - b.order)
    for (let i = siblings.length - 1; i >= 0; i--) {
      const node = siblings[i]!
      pending.push({ node, depth, categoryId: node.categoryId || inherited })
    }
  }
  addChildren(null, 0, plan.categoryId)
  while (pending.length) {
    const row = pending.pop()!
    rows.push(row)
    if (row.node.kind !== 'task' && !collapsed.has(row.node.id)) addChildren(row.node.id, row.depth + 1, row.categoryId)
  }
  return rows
}
/** A vertical gap has several possible parents; horizontal movement selects depth. */
export function projectDrop(rows: TreeRow[], index: number, desiredDepth: number) {
  const previous = rows[index - 1], next = rows[index]
  const minimum = next?.depth || 0
  const maximum = previous ? previous.depth + (previous.node.kind === 'task' ? 0 : 1) : 0
  const depth = Math.max(minimum, Math.min(maximum, Math.max(0, desiredDepth)))
  let parentId: string | null = null
  if (depth > 0) for (let cursor = index - 1; cursor >= 0; cursor--) {
    const row = rows[cursor]!
    if (row.depth === depth - 1 && row.node.kind !== 'task') { parentId = row.node.id; break }
  }
  const before = rows.slice(index).find(row => row.depth === depth && row.node.parentId === parentId)
  return { depth, parentId, beforeId: before?.node.id || null }
}
