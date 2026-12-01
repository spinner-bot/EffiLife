<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import type { weeklyReview } from '../../domain/weekly-review'
import type { ProgressLog } from '../../domain/models'
import { current } from '../../application/runtime'
import { exactDuration, t } from '../../i18n'
import Panel from '../../ui/Panel.vue'
import Icon from '../../ui/Icon.vue'
import UiButton from '../../ui/UiButton.vue'
import ReportTimeSources from './ReportTimeSources.vue'
import { useActivityReturn } from '../history/history-route'
import { logDateLabel } from '../plans/log-date'

const props = defineProps<{ plans: ReturnType<typeof weeklyReview>['plans']; period: { month: string } | { date: string } }>()
const router = useRouter(), route = useRoute()
const list = ref<HTMLElement>()
const report = computed(() => 'month' in props.period ? 'monthly' : 'weekly')
const active = computed(() => props.plans.find(item => item.plan.id === route.query.plan))
function page(value: unknown) {
  return typeof value === 'string' && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1
}
const planPage = computed(() => page(route.query.planPage)), evidencePage = computed(() => page(route.query.evidencePage))
const visible = computed(() => {
  const first = props.plans.slice(0, planPage.value * 8)
  if (active.value && !first.includes(active.value)) first.push(active.value)
  return first
})
const showLogs = computed(() => Boolean(active.value?.logs.length && (route.query.planView !== 'time' || !active.value.sources.length)))
function update(plan?: string, view?: 'time' | 'logs', evidence = 1, groups = planPage.value) {
  return router.replace({ name: report.value, query: { ...route.query, ...props.period, plan, planView: view,
    evidencePage: evidence > 1 ? String(evidence) : undefined, planPage: groups > 1 ? String(groups) : undefined } })
}
async function morePlans() {
  const shown = new Set(visible.value.map(item => item.plan.id))
  await update(active.value?.plan.id, active.value ? (showLogs.value ? 'logs' : 'time') : undefined, evidencePage.value, planPage.value + 1)
  await nextTick()
  const next = visible.value.find(item => !shown.has(item.plan.id))
  if (next) document.getElementById('report-plan-' + next.plan.id)?.focus()
}
async function moreEvidence() {
  const offset = evidencePage.value * 12
  await update(active.value?.plan.id, showLogs.value ? 'logs' : 'time', evidencePage.value + 1)
  await nextTick()
  list.value?.querySelectorAll<HTMLAnchorElement>('.plan-evidence-list a')[offset]?.focus()
}
function origin(kind: 'log' | 'record', id: string) {
  const fullPath = router.resolve({ name: report.value, query: { ...route.query, ...props.period }, hash: '#plan-evidence-' + kind + '-' + id }).fullPath
  return { from: 'plan-report', report: fullPath }
}
function recordTarget(id: string) {
  return { name: 'record', params: { id }, query: origin('record', id) }
}
function logTarget(log: ProgressLog) {
  return { name: 'plan', params: { id: active.value!.plan.id }, query: { ...origin('log', log.id), task: log.taskId, log: log.id } }
}
useActivityReturn('plan-evidence', () => list.value?.querySelector<HTMLButtonElement>('[aria-expanded=true]') || list.value || null)
</script>
<template>
  <Panel :title="t('reports.planTitle')">
    <div ref="list" class="plan-review" tabindex="-1">
      <p v-if="!plans.length" class="small muted empty-report">{{ t('reports.noPlans') }}</p>
      <div v-for="item in visible" :key="item.plan.id" class="report-plan">
        <button :id="'report-plan-' + item.plan.id" class="report-plan-toggle" type="button" :aria-expanded="item === active"
          :aria-controls="item === active ? 'period-plan-' + item.plan.id : undefined" @click="update(item === active ? undefined : item.plan.id)">
          <span class="plan-identity"><strong>{{ item.plan.title }}</strong><small>{{ t('reports.planLogs', { count: item.logs.length }) }}<template v-if="item.untimed"> · {{ t('reports.untimedCount', { count: item.untimed }) }}</template><template v-if="item.plan.archivedAt"> · {{ t('plans.archived') }}</template></small></span>
          <span class="plan-total">{{ exactDuration(item.minutes) }}<Icon :name="item === active ? 'expand' : 'next'" :size="16" /></span>
        </button>
        <div v-if="item === active" :id="'period-plan-' + item.plan.id" class="plan-evidence">
          <div v-if="item.logs.length && item.sources.length" class="cluster view-switch">
            <UiButton variant="ghost" :aria-pressed="showLogs" @click="update(item.plan.id, 'logs')">{{ t('reports.planLogs', { count: item.logs.length }) }}</UiButton>
            <UiButton variant="ghost" :aria-pressed="!showLogs" @click="update(item.plan.id, 'time')">{{ t('reports.planSources', { count: item.sources.length }) }}</UiButton>
          </div>
          <template v-if="!showLogs">
            <p v-if="item.reference" class="small muted">{{ t('weekly.reference', { value: exactDuration(item.reference) }) }}</p>
            <p v-if="item.overlap" class="small muted">{{ t('reports.planOverlap', { duration: exactDuration(item.overlap) }) }}</p>
          </template>
          <div class="plan-evidence-list">
            <template v-if="showLogs">
              <RouterLink v-for="{ log, title } in item.logs.slice(0, evidencePage * 12)" :id="'plan-evidence-log-' + log.id" :key="log.id" :to="logTarget(log)" class="plan-log-link">
                <strong>{{ log.content || title }}</strong>
                <small>{{ logDateLabel(log, current.preferences.timeZone) }} · {{ t(log.kind === 'completion' ? 'reports.logCompletion' : 'reports.logProgress') }}<template v-if="!log.recordIds.length"> · {{ t('reports.untimed') }}</template><template v-if="log.taskId"> · {{ title }}</template></small>
              </RouterLink>
            </template>
            <ReportTimeSources v-else :sources="item.sources" :limit="evidencePage * 12" id-prefix="plan-evidence-record-" :to="recordTarget" />
          </div>
          <UiButton v-if="(showLogs ? item.logs.length : item.sources.length) > evidencePage * 12" variant="ghost" @click="moreEvidence">{{ t('history.more') }}</UiButton>
        </div>
      </div>
      <UiButton v-if="plans.length > visible.length" variant="ghost" @click="morePlans">{{ t('reports.morePlans') }}</UiButton>
      <p v-if="plans.length > 1" class="small muted plan-help">{{ t('reports.planHelp') }}</p>
    </div>
  </Panel>
</template>
<style scoped>
.plan-review { padding: .25rem var(--space-5) .75rem; }
.report-plan + .report-plan { border-top: 1px solid var(--line); }
.report-plan-toggle { display: flex; align-items: center; justify-content: space-between; gap: .75rem; width: 100%; min-height: 48px; padding: .6rem 0; background: transparent; border: 0; color: var(--ink); text-align: start; font: inherit; cursor: pointer; }
.plan-identity, .plan-log-link { display: grid; gap: .2rem; min-width: 0; overflow-wrap: anywhere; }
.plan-identity small, .plan-log-link small { color: var(--muted); }
.plan-total { display: flex; align-items: center; justify-content: flex-end; gap: .35rem; font-variant-numeric: tabular-nums; text-align: end; }
.plan-total svg { flex-shrink: 0; }
.plan-evidence { margin: .15rem 0 .75rem; padding-inline-start: var(--space-4); border-inline-start: 2px solid var(--line); }
.plan-log-link { padding: .55rem 0; color: var(--ink); text-decoration: none; }
.plan-log-link strong { font-weight: 500; }
.plan-log-link:hover, .report-plan-toggle:hover { background: var(--subtle); }
.view-switch { gap: .25rem; }
.view-switch [aria-pressed=true] { background: var(--subtle); color: var(--accent); }
.empty-report, .plan-help { margin: .75rem 0 .25rem; }
</style>
