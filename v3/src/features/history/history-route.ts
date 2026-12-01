import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import type { Activity, ActivitySource } from '../../domain/activity-history'

export function historyFilters(query: LocationQuery) {
  const source = query.source
  return {
    q: typeof query.q === 'string' ? query.q : '',
    source: (source === 'record' || source === 'log' || source === 'todo' ? source : '') as ActivitySource | '',
    page: typeof query.page === 'string' && /^[1-9]\d{0,5}$/.test(query.page) ? Number(query.page) : 1,
  }
}

export function historyQuery(q: string, source: string, page = 1): LocationQueryRaw {
  return { q: q || undefined, source: source || undefined, page: page > 1 ? String(page) : undefined }
}

export function activityTarget(entry: Pick<Activity, 'source' | 'id' | 'planId' | 'taskId'>, origin?: LocationQueryRaw) {
  const query = origin || {}
  if (entry.source === 'record') return { name: 'record', params: { id: entry.id }, query }
  if (entry.source === 'todo') return { name: 'todos', query: { ...query, todo: entry.id } }
  return { name: 'plan', params: { id: entry.planId }, query: { ...query, task: entry.taskId, log: entry.id } }
}

export function activityOrigin(query: LocationQuery) {
  if (query.from === 'checkins' && typeof query.date === 'string') return { name: 'checkins', query: { date: query.date } }
  if (query.from === 'weekly' && typeof query.date === 'string') return { name: 'weekly', query: { date: query.date, events: typeof query.events === 'string' ? query.events : undefined } }
  if (query.from !== 'history') return undefined
  const { q, source, page } = historyFilters(query)
  return { name: 'history', query: historyQuery(q, source, page) }
}
