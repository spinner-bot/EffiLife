import type { Plan } from '../../domain/models'
import { t } from '../../i18n'
import { flattenTree } from '../plans/tree-projection'

export function recordingTaskOptions(plan: Plan) {
  const options: { id: string; label: string; description: string }[] = []
  const path: string[] = []
  const labelCounts = new Map<string, number>()
  for (const { node, depth } of flattenTree(plan, new Set())) {
    path.length = depth
    if (node.kind !== 'task') {
      path.push(node.title)
      continue
    }
    const label = path.length ? node.title + ' · ' + path.join(' › ') : node.title
    options.push({ id: node.id, label, description: node.description.trim() })
    labelCounts.set(label, (labelCounts.get(label) || 0) + 1)
  }

  const detailedCounts = new Map<string, number>()
  for (const item of options) {
    if (labelCounts.get(item.label)! > 1 && item.description) item.label += ' · ' + item.description
    detailedCounts.set(item.label, (detailedCounts.get(item.label) || 0) + 1)
  }
  const occurrences = new Map<string, number>()
  return options.map(({ id, label }) => {
    if (detailedCounts.get(label) === 1) return { id, label }
    const position = (occurrences.get(label) || 0) + 1
    occurrences.set(label, position)
    return { id, label: label + ' · ' + t('record.sameNameOrder', { value: position }) }
  })
}
