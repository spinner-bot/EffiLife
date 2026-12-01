import { onMounted, watch } from 'vue'
import { useRoute, type LocationQuery, type LocationQueryRaw } from 'vue-router'
import type { Activity, ActivitySource } from '../../domain/activity-history'

export function historyFilters(query: LocationQuery) {
  const source = query.source
  return {
    q: typeof query.q === 'string' ? query.q : '',
    source: (source === 'record' || source === 'log' || source === 'todo' ? source : '') as ActivitySource | '',
    since: typeof query.since === 'string' ? query.since : '',
    until: typeof query.until === 'string' ? query.until : '',
    page: typeof query.page === 'string' && /^[1-9]\d{0,5}$/.test(query.page) ? Number(query.page) : 1,
  }
}

export type HistoryFilters = ReturnType<typeof historyFilters>
export function historyQuery({ q, source, page, since, until }: HistoryFilters): LocationQueryRaw {
  return { q: q || undefined, source: source || undefined, page: page > 1 ? String(page) : undefined,
    since: since || undefined, until: until || undefined }
}

export function activityRowId(entry: Pick<Activity, 'source' | 'id'>, view: 'history' | 'daily') {
  return view + '-' + entry.source + '-' + entry.id
}

export function useActivityReturn(view: 'history' | 'daily' | 'todo-time' | 'plan-row' | 'task-record' | 'month-day' | 'category-record' | 'checkin-goal' | 'checkin-day' | 'due-todo' | 'plan-evidence', fallback?: () => HTMLElement | null) {
  const route = useRoute()
  function restoreRow() {
    if (!route.hash.startsWith('#' + view + '-')) return
    const row = document.getElementById(route.hash.slice(1)) || fallback?.()
    if (row) {
      row.focus({ preventScroll: true })
      row.scrollIntoView({ block: 'center' })
    } else {
      window.scrollTo({ top: 0 })
    }
  }
  onMounted(restoreRow)
  watch(() => route.hash, restoreRow, { flush: 'post' })
}

export function activityTarget(entry: Pick<Activity, 'source' | 'id' | 'planId' | 'taskId'>, origin?: LocationQueryRaw) {
  const from = origin?.from
  const query = from === 'history' || from === 'daily' ? { ...origin, returnRow: activityRowId(entry, from) } : origin || {}
  if (entry.source === 'record') return { name: 'record', params: { id: entry.id }, query }
  if (entry.source === 'todo') return { name: 'todos', query: { ...query, todo: entry.id } }
  return { name: 'plan', params: { id: entry.planId }, query: { ...query, task: entry.taskId, log: entry.id } }
}

export function activityOrigin(query: LocationQuery) {
  if (query.from === 'checkins' && typeof query.date === 'string') {
    const hash = typeof query.returnRow === 'string' && query.returnRow.startsWith('checkin-day-') ? '#' + query.returnRow : undefined
    return { name: 'checkins', query: { date: query.date, trend: typeof query.trend === 'string' ? query.trend : undefined }, hash }
  }
  if (query.from === 'weekly' && typeof query.date === 'string') return { name: 'weekly', query: { date: query.date, events: typeof query.events === 'string' ? query.events : undefined } }
  if (query.from === 'daily' && typeof query.date === 'string') {
    return { name: 'time', query: { date: query.date, week: typeof query.week === 'string' ? query.week : undefined,
      report: typeof query.report === 'string' ? query.report : undefined, dayPage: typeof query.dayPage === 'string' ? query.dayPage : undefined },
      hash: typeof query.returnRow === 'string' && query.returnRow.startsWith('daily-') ? '#' + query.returnRow : undefined }
  }
  if (query.from !== 'history') return undefined
  const hash = typeof query.returnRow === 'string' && query.returnRow.startsWith('history-') ? '#' + query.returnRow : undefined
  return { name: 'history', query: historyQuery(historyFilters(query)), hash }
}
