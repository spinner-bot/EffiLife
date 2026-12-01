import { assertOptionalPreferences } from './preferences'
import type { Workspace } from './models'
import { requireCondition } from './errors'
import { minutesBetween } from './time'
import { validRule } from './time-planning'
import type { TimeRule } from './models'
import { assertPackages } from './package-validation'
import { assertRecurrence } from './todo-recurrence'
import type { TodoRecurrence } from './models'

export function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value))
}
function rows(value: unknown): Array<Record<string, unknown>> {
  requireCondition(Array.isArray(value) && value.every(isObject), 'storage.invalidWorkspace')
  return value
}
function text(value: unknown): asserts value is string {
  requireCondition(typeof value === 'string', 'storage.invalidWorkspace')
}
function validInstant(value: unknown): asserts value is string {
  requireCondition(typeof value === 'string' && Number.isFinite(Date.parse(value)), 'storage.invalidWorkspace')
}
function unique(values: unknown[]) {
  requireCondition(values.every(value => typeof value === 'string' && value.length > 0) && new Set(values).size === values.length, 'storage.duplicateIdentity')
}

export function assertWorkspace(value: unknown): asserts value is Workspace {
  requireCondition(isObject(value) && value.schemaVersion === 1, 'storage.unsupportedSchema')
  text(value.productVersion)
  validInstant(value.updatedAt)
  requireCondition(Number.isSafeInteger(value.revision) && Number(value.revision) >= 0, 'storage.invalidWorkspace')
  const categories = rows(value.categories)
  unique(categories.map(category => category.id))
  const categoryIds = new Set(categories.map(category => category.id))
  for (const category of categories) {
    text(category.name); text(category.color); text(category.icon)
    if (category.description !== undefined) text(category.description)
    requireCondition(Number.isFinite(category.difficulty) && Number(category.difficulty) >= 0, 'storage.invalidWorkspace')
  }
  const plans = rows(value.plans)
  unique(plans.map(plan => plan.id))
  const planNodes = new Map<string, Set<unknown>>()
  const logOwners = new Map<string, { planId: unknown; taskId: unknown; recordIds: Set<unknown> }>()
  for (const plan of plans) {
    text(plan.title); text(plan.description); validInstant(plan.createdAt); validInstant(plan.updatedAt)
    requireCondition(plan.categoryId === undefined || categoryIds.has(plan.categoryId), 'storage.danglingReference')
    if (plan.archivedAt !== undefined) validInstant(plan.archivedAt)
    const nodes = rows(plan.nodes)
    unique(nodes.map(node => node.id))
    const byId = new Map(nodes.map(node => [node.id, node]))
    planNodes.set(String(plan.id), new Set(byId.keys()))
    for (const node of nodes) {
      text(node.title); text(node.description)
      requireCondition(['task', 'section', 'group'].includes(String(node.kind)), 'storage.invalidWorkspace')
      requireCondition(Number.isFinite(node.order) && Number.isFinite(node.estimatedMinutes) && Number(node.estimatedMinutes) >= 0, 'storage.invalidWorkspace')
      requireCondition(node.categoryId === undefined || categoryIds.has(node.categoryId), 'storage.danglingReference')
      if (node.completedAt !== undefined) validInstant(node.completedAt)
      const visited = new Set<unknown>([node.id])
      let parentId = node.parentId
      while (parentId !== null) {
        requireCondition(byId.has(parentId) && !visited.has(parentId), 'storage.invalidTree')
        visited.add(parentId)
        const parent = byId.get(parentId)!
        requireCondition(parent.kind !== 'task', 'storage.invalidTree')
        parentId = parent.parentId
      }
    }
    const logs = rows(plan.logs)
    unique(logs.map(log => log.id))
    for (const log of logs) {
      requireCondition(!logOwners.has(String(log.id)), 'storage.duplicateIdentity')
      text(log.content); validInstant(log.occurredAt)
      requireCondition(log.kind === 'progress' || log.kind === 'completion', 'storage.invalidWorkspace')
      requireCondition(log.taskId === undefined || byId.get(log.taskId)?.kind === 'task', 'storage.danglingReference')
      requireCondition(Array.isArray(log.recordIds), 'storage.invalidWorkspace')
      unique(log.recordIds)
      logOwners.set(String(log.id), { planId: plan.id, taskId: log.taskId, recordIds: new Set(log.recordIds) })
    }
  }
  if (value.checkIns !== undefined) {
    const goals = rows(value.checkIns)
    for (const goal of goals) {
      requireCondition(typeof goal.targetId === 'string' && (
        goal.kind === 'category' && categoryIds.has(goal.targetId) || goal.kind === 'plan' && planNodes.has(goal.targetId)
      ), 'storage.danglingReference')
      requireCondition(Number.isInteger(goal.daysPerWeek) && Number(goal.daysPerWeek) >= 1 && Number(goal.daysPerWeek) <= 7, 'storage.invalidWorkspace')
    }
    unique(goals.map(item => item.kind + ':' + item.targetId))
  }
  const records = rows(value.records)
  unique(records.map(record => record.id))
  const recordById = new Map(records.map(record => [record.id, record]))
  const todos = rows(value.todos)
  unique(todos.map(todo => todo.id))
  const todoById = new Map(todos.map(todo => [todo.id, todo]))
  const todoRecordIds = new Map(todos.map(todo => [todo.id, Array.isArray(todo.recordIds) ? new Set(todo.recordIds) : undefined]))
  for (const record of records) {
    text(record.title); text(record.note); validInstant(record.startAt); validInstant(record.endAt)
    minutesBetween(record.startAt, record.endAt)
    requireCondition(categoryIds.has(record.categoryId), 'storage.danglingReference')
    requireCondition(record.timing === 'actual' || record.timing === 'confirmed-reference', 'storage.invalidWorkspace')
    requireCondition(['manual', 'legacy-import', 'archive'].includes(String(record.source)), 'storage.invalidWorkspace')
    requireCondition(record.planId === undefined || planNodes.has(String(record.planId)), 'storage.danglingReference')
    requireCondition(record.taskId === undefined || planNodes.get(String(record.planId))?.has(record.taskId), 'storage.danglingReference')
    if (record.todoId !== undefined) {
      requireCondition(todoRecordIds.get(record.todoId)?.has(record.id), 'storage.danglingReference')
    }
    if (record.logId !== undefined) {
      const log = logOwners.get(String(record.logId))
      requireCondition(log && log.planId === record.planId && log.taskId === record.taskId && log.recordIds.has(record.id), 'storage.danglingReference')
    }
  }
  for (const [id, log] of logOwners) for (const recordId of log.recordIds) {
    requireCondition(recordById.get(recordId)?.logId === id, 'storage.danglingReference')
  }
  for (const todo of todos) {
    text(todo.title); text(todo.description)
    validInstant(todo.createdAt); validInstant(todo.updatedAt); validInstant(todo.startAt)
    if (todo.deadline !== undefined) validInstant(todo.deadline)
    if (todo.reminderVersion !== undefined) requireCondition(typeof todo.reminderVersion === 'string' && todo.reminderVersion.length > 0, 'storage.invalidWorkspace')
    if (todo.readReminder !== undefined) {
      requireCondition(isObject(todo.readReminder) && ['upcoming', 'overdue'].includes(String(todo.readReminder.stage)), 'storage.invalidWorkspace')
      validInstant(todo.readReminder.deadline)
      if (todo.readReminder.snoozedUntil !== undefined) validInstant(todo.readReminder.snoozedUntil)
    }
    if (todo.completedAt !== undefined) validInstant(todo.completedAt)
    requireCondition(categoryIds.has(todo.categoryId), 'storage.danglingReference')
    requireCondition(['pending', 'in-progress', 'completed', 'archived', 'cancelled'].includes(String(todo.status)), 'storage.invalidWorkspace')
    requireCondition(typeof todo.urgent === 'boolean' && typeof todo.important === 'boolean', 'storage.invalidWorkspace')
    requireCondition(Number.isSafeInteger(todo.priorityRank) && Number(todo.priorityRank) >= 0 && Number.isFinite(todo.estimatedMinutes) && Number(todo.estimatedMinutes) >= 0, 'storage.invalidWorkspace')
    requireCondition(Array.isArray(todo.tags) && todo.tags.every(tag => typeof tag === 'string'), 'storage.invalidWorkspace')
    requireCondition(Array.isArray(todo.recordIds) && todo.recordIds.every(id => recordById.has(id)), 'storage.danglingReference')
    for (const id of todo.recordIds) {
      const record = recordById.get(id)!
      // Older v3 and legacy archives only had the forward list. Preserve it
      // until the next edit; all newly written reverse links are consistent.
      requireCondition(record.todoId === undefined || record.todoId === todo.id, 'storage.danglingReference')
    }
    if (todo.pinned !== undefined) requireCondition(typeof todo.pinned === 'boolean', 'storage.invalidWorkspace')
    if (todo.sortOrder !== undefined) requireCondition(Number.isFinite(todo.sortOrder), 'storage.invalidWorkspace')
    if (todo.deadlineWarningDays !== undefined) requireCondition(Number.isSafeInteger(todo.deadlineWarningDays) && Number(todo.deadlineWarningDays) >= 0, 'storage.invalidWorkspace')
    if (todo.recurrence !== undefined) { requireCondition(isObject(todo.recurrence), 'storage.invalidWorkspace'); assertRecurrence(todo.recurrence as unknown as TodoRecurrence) }
    if (todo.recurrenceBaseDeadline !== undefined) {
      requireCondition(todo.recurrence && todo.deadline, 'storage.invalidWorkspace')
      validInstant(todo.recurrenceBaseDeadline)
    }
    if (todo.subtasks !== undefined) {
      const subtasks = rows(todo.subtasks)
      unique(subtasks.map(item => item.id))
      for (const item of subtasks) { text(item.title); requireCondition(typeof item.completed === 'boolean', 'storage.invalidWorkspace'); if (item.completedAt !== undefined) validInstant(item.completedAt) }
    }
    requireCondition(todo.relatedPlanId === undefined || planNodes.has(String(todo.relatedPlanId)), 'storage.danglingReference')
    requireCondition(todo.relatedTaskId === undefined || planNodes.get(String(todo.relatedPlanId))?.has(todo.relatedTaskId), 'storage.danglingReference')
    requireCondition(todo.nextOccurrenceId === undefined || todo.nextOccurrenceId !== todo.id && todoById.get(todo.nextOccurrenceId)?.previousOccurrenceId === todo.id, 'storage.danglingReference')
    requireCondition(todo.previousOccurrenceId === undefined || todo.previousOccurrenceId !== todo.id && todoById.get(todo.previousOccurrenceId)?.nextOccurrenceId === todo.id, 'storage.danglingReference')
  }
  const checkedTodos = new Set<unknown>()
  for (const todo of todos) {
    const path = new Set<unknown>()
    let cursor: Record<string, unknown> | undefined = todo
    while (cursor && !checkedTodos.has(cursor.id)) {
      requireCondition(!path.has(cursor.id), 'storage.invalidTree')
      path.add(cursor.id); cursor = todoById.get(cursor.nextOccurrenceId)
    }
    for (const id of path) checkedTodos.add(id)
  }
  requireCondition(isObject(value.preferences), 'storage.invalidWorkspace')
  const preferences = value.preferences
  assertOptionalPreferences(preferences, 'storage.invalidWorkspace')
  requireCondition(preferences.defaultCategoryId === undefined || categoryIds.has(preferences.defaultCategoryId), 'storage.danglingReference')
  text(preferences.locale); text(preferences.fontId); text(preferences.timeZone)
  requireCondition(Number.isSafeInteger(preferences.themeId) && Number(preferences.themeId) >= 0, 'storage.invalidWorkspace')
  requireCondition(Number.isInteger(preferences.weekStartsOn) && Number(preferences.weekStartsOn) >= 0 && Number(preferences.weekStartsOn) <= 6, 'storage.invalidWorkspace')
  try { new Intl.DateTimeFormat(preferences.locale, { timeZone: preferences.timeZone }).format() } catch {
    requireCondition(false, 'storage.invalidWorkspace')
  }
  requireCondition(isObject(value.receipts), 'storage.invalidWorkspace')
  for (const receipt of Object.values(value.receipts)) requireCondition(isObject(receipt) && typeof receipt.fingerprint === 'string' && isObject(receipt.result), 'storage.invalidWorkspace')
  assertPackages(value.packages, value.packageTombstones, value.extensionAudit)
  if (value.timePlanning !== undefined) {
    requireCondition(isObject(value.timePlanning), 'storage.invalidWorkspace')
    const planning = value.timePlanning
    const timePlans = rows(planning.plans)
    unique(timePlans.map(plan => plan.id))
    const ids = new Set(timePlans.map(plan => plan.id))
    for (const plan of timePlans) {
      text(plan.name)
      requireCondition(plan.mode === 'allocation' || plan.mode === 'partition', 'storage.invalidWorkspace')
      const items = rows(plan.items)
      unique(items.map(item => item.categoryId))
      requireCondition(items.length > 0, 'storage.invalidWorkspace')
      for (const item of items) requireCondition(categoryIds.has(item.categoryId) && Number.isFinite(item.minutes) && Number(item.minutes) >= 0, 'storage.invalidWorkspace')
      requireCondition(plan.mode !== 'partition' || items.some(item => item.categoryId === plan.backgroundCategoryId), 'storage.danglingReference')
    }
    const rules = rows(planning.rules)
    unique(rules.map(rule => rule.id))
    for (const rule of rules) requireCondition(typeof rule.value === 'string' && ids.has(rule.planId) && validRule(rule.kind as TimeRule['kind'], rule.value), 'storage.invalidWorkspace')
    requireCondition(isObject(planning.overrides), 'storage.invalidWorkspace')
    for (const [date, id] of Object.entries(planning.overrides)) requireCondition(/^\d{4}-\d{2}-\d{2}$/.test(date) && ids.has(id), 'storage.danglingReference')
  }
}

