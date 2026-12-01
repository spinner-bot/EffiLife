<script setup lang="ts">
import { computed, nextTick, reactive, ref, shallowRef, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import type { NodeKind, PlanNode, ProgressLog } from '../../domain/models'
import { current, dispatch } from '../../application/runtime'
import { planProgress, effectivePlanCategory } from '../../domain/plans'
import { planMinutes } from '../../domain/selectors'
import { dateKey } from '../../domain/time'
import { t, duration, errorMessage } from '../../i18n'
import { openRecord, notify, confirmAction } from '../../ui/state'
import { planTaskFilters, planTaskTarget } from './task-route'
import { activityOrigin, useActivityReturn } from '../history/history-route'
import PageHeader from '../../ui/PageHeader.vue'
import UiButton from '../../ui/UiButton.vue'
import UiDialog from '../../ui/UiDialog.vue'
import Panel from '../../ui/Panel.vue'
import EmptyState from '../../ui/EmptyState.vue'
import Icon from '../../ui/Icon.vue'
import TextEditorDialog from '../../ui/TextEditorDialog.vue'
import { planReportReturn } from '../reports/report-route'
import { logDateLabel } from './log-date'
import PlanTree, { type TreeAction } from './PlanTree.vue'
import CategorySelect from '../categories/CategorySelect.vue'
import NodeEditor from './NodeEditor.vue'
import ActionMenu from '../../ui/ActionMenu.vue'
import LogEditor from './LogEditor.vue'

const route = useRoute(), router = useRouter()
useActivityReturn('plan-row', () => document.getElementById('plan-task-search') || document.getElementById('plan-first-group') || document.getElementById('plan-back'))
const origin = computed(() => route.query.from === 'plan-report'
  ? planReportReturn(router, route.query.report, route.params.id, 'log', route.query.log)
  : activityOrigin(route.query))
const plan = computed(() => current.value.plans.find(item => item.id === route.params.id))
const nodesById = computed(() => new Map(plan.value?.nodes.map(node => [node.id, node])))
const progress = computed(() => plan.value ? planProgress(plan.value) : { total: 0, completed: 0, percent: 0, logs: 0 })
const editor = reactive({ open: false, parentId: null as string | null, kind: 'task' as NodeKind, node: undefined as PlanNode | undefined })
const renaming = ref(false)
const categoryTarget = ref<{ id: string | null; title: string; kind: 'plan' | 'group' | 'task' }>()
const categoryId = ref('life')
const categoryError = ref('')
const selected = computed(() => String(route.query.task || ''))
const selectedLog = computed(() => String(route.query.log || ''))
const editingLog = shallowRef<ProgressLog>()
const logs = computed(() => [...(plan.value?.logs || [])].filter(log => !selected.value || log.taskId === selected.value).sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt)))
watch([selected, selectedLog, () => plan.value?.id], async () => {
  await nextTick()
  if (route.hash.startsWith('#plan-row-')) return
  const selector = selectedLog.value ? '[data-log-id="' + CSS.escape(selectedLog.value) + '"]' : selected.value ? '[data-node-id="' + CSS.escape(selected.value) + '"]' : ''
  if (!selector) return
  const source = document.querySelector<HTMLElement>(selector)
  if (selectedLog.value && route.query.from === 'plan-report') (source || document.getElementById('plan-back'))?.focus({ preventScroll: true })
  source?.scrollIntoView({ block: 'center' })
}, { immediate: true, flush: 'post' })
function logDate(log: ProgressLog) { const record = current.value.records.find(item => log.recordIds.includes(item.id)); return dateKey(record?.startAt || log.occurredAt, current.value.preferences.timeZone) }
async function deleteLog(log: ProgressLog) {
  if (!plan.value || !await confirmAction(t('plans.deleteLog'), t('plans.deleteLogBody'))) return
  try { await dispatch({ type: 'deleteLog', planId: plan.value.id, logId: log.id }) } catch (failure) { notify(errorMessage(failure), 'error') }
}
function logMenu(log: ProgressLog) { return [{ label: t('plans.editLog'), icon: 'edit', action: () => { editingLog.value = log } }, { label: t('plans.deleteLog'), icon: 'delete', danger: true, action: () => deleteLog(log) }] }
function add(kind: NodeKind, parentId: string | null = null) { Object.assign(editor, { open: true, parentId, kind, node: undefined }) }
function assignCategory(node?: PlanNode) {
  if (!plan.value) return
  categoryTarget.value = { id: node?.id ?? null, title: node?.title ?? plan.value.title, kind: !node ? 'plan' : node.kind === 'task' ? 'task' : 'group' }
  categoryId.value = effectivePlanCategory(current.value, plan.value, node?.id)
  categoryError.value = ''
}
async function action(type: TreeAction, node: PlanNode) {
  if (!plan.value) return
  if (type === 'record') { openRecord({ planId: plan.value.id, taskId: node.id }); return }
  if (type === 'edit') { Object.assign(editor, { open: true, parentId: node.parentId, kind: node.kind, node }); return }
  if (type === 'addTask' || type === 'addGroup') { add(type === 'addTask' ? 'task' : 'group', node.id); return }
  if (type === 'category') { assignCategory(node); return }
  try {
    if (type === 'complete') await dispatch({ type: 'setTaskCompletion', planId: plan.value.id, taskId: node.id, completed: !node.completedAt })
    if (type === 'delete' && await confirmAction(t('plans.deleteNodeConfirm'))) await dispatch({ type: 'deleteNode', planId: plan.value.id, nodeId: node.id })
  } catch (failure) { notify(errorMessage(failure), 'error') }
}
async function saveCategory(wholePlan = false) {
  if (!plan.value || !categoryTarget.value) return
  try { await dispatch({ type: 'assignCategory', planId: plan.value.id, nodeId: categoryTarget.value.id, categoryId: categoryId.value, overwrite: categoryTarget.value.kind === 'group' || (categoryTarget.value.kind === 'plan' && wholePlan) }); categoryTarget.value = undefined } catch (failure) { categoryError.value = errorMessage(failure) }
}
async function archive() {
  if (!plan.value) return
  try { await dispatch({ type: 'archivePlan', planId: plan.value.id, archived: !plan.value.archivedAt }) } catch (failure) { notify(errorMessage(failure), 'error') }
}
async function rename(value: { title: string; description: string }) {
  if (plan.value) await dispatch({ type: 'updatePlan', planId: plan.value.id, ...value })
}
</script>
<template>
  <template v-if="plan">
    <RouterLink id="plan-back" :to="origin || '/plans'" class="text-link" style="margin-bottom: var(--space-5)">{{ t('common.back') }} · {{ t(origin?.name === 'time' ? 'daily.title' : origin ? origin.name + '.title' : 'nav.plans') }}</RouterLink>
    <PageHeader :title="plan.title" :subtitle="plan.description">
      <UiButton variant="ghost" :aria-label="t('plans.assignPlanCategory')" @click="assignCategory()"><Icon name="tag" :size="18" /></UiButton>
      <UiButton variant="ghost" :aria-label="t('plans.rename')" @click="renaming = true"><Icon name="edit" :size="18" /></UiButton>
      <UiButton @click="archive"><Icon :name="plan.archivedAt ? 'restore' : 'archive'" :size="18" />{{ plan.archivedAt ? t('common.restore') : t('common.archive') }}</UiButton>
      <UiButton v-if="!plan.archivedAt" variant="primary" @click="openRecord({ planId: plan.id })"><Icon name="log" :size="18" />{{ t('plans.recordProgress') }}</UiButton>
    </PageHeader>
    <div class="stats-grid">
      <section class="panel stat"><div><p class="stat-label">{{ t('plans.structure') }}</p><strong class="stat-value">{{ progress.completed }} / {{ progress.total }}</strong></div><span class="stat-icon"><Icon name="done" /></span></section>
      <section class="panel stat"><div><p class="stat-label">{{ t('plans.logs') }}</p><strong class="stat-value">{{ plan.logs.length }}</strong></div><span class="stat-icon"><Icon name="log" /></span></section>
      <section class="panel stat"><div><p class="stat-label">{{ t('plans.totalTime') }}</p><strong class="stat-value">{{ duration(planMinutes(current, plan)) }}</strong></div><span class="stat-icon"><Icon name="time" /></span></section>
    </div>
    <div class="plan-detail-grid">
      <Panel class="plan-structure-panel" :title="t('plans.structure')">
        <template #actions><div v-if="!plan.archivedAt" class="cluster"><UiButton variant="ghost" @click="add('section')"><Icon name="plus" :size="16" />{{ t('plans.addSection') }}</UiButton><UiButton variant="ghost" @click="add('task')"><Icon name="plus" :size="16" />{{ t('plans.addTask') }}</UiButton></div></template>
        <PlanTree v-if="plan.nodes.some(node => !node.deletedAt) || planTaskFilters(route.query).active" :plan="plan" :selected="selected" @action="action" />
        <EmptyState v-else :title="t('plans.noTasks')" icon="book"><UiButton v-if="!plan.archivedAt" id="plan-first-group" @click="add('section')">{{ t('plans.addSection') }}</UiButton></EmptyState>
      </Panel>
      <Panel :title="t('plans.logs')">
        <template #actions><RouterLink v-if="selected" :to="{ name: 'plan', params: { id: plan.id } }" class="text-link">{{ t('common.all') }}</RouterLink></template>
        <div v-if="logs.length" class="panel-body">
          <div v-for="log in logs" :key="log.id" class="log-entry" :tabindex="selectedLog === log.id ? -1 : undefined" :data-log-id="log.id" :data-selected="selectedLog === log.id">
            <div class="cluster spread small muted"><span>{{ logDateLabel(log, current.preferences.timeZone) }}</span><div class="cluster"><span v-if="log.kind === 'completion'" class="badge success">{{ t('plans.completed') }}</span><ActionMenu :items="logMenu(log)" /></div></div>
            <RouterLink v-if="log.taskId && nodesById.has(log.taskId) && !nodesById.get(log.taskId)?.deletedAt" :id="'plan-row-log-' + log.id" :to="planTaskTarget(router, route, log.taskId, log.id)" class="text-link small">{{ nodesById.get(log.taskId)?.title }}</RouterLink>
            <span v-else-if="log.taskId" class="small muted">{{ nodesById.get(log.taskId)?.title }}</span>
            <p class="log-content">{{ log.content }}</p><p v-if="log.timingReference && !log.recordIds.length" class="small muted">{{ t('record.reference', { minutes: Math.round(log.timingReference.minutes) }) }}</p>
            <RouterLink v-if="log.recordIds.length" :to="{ path: '/time', query: { record: log.recordIds[0], date: logDate(log) } }" class="text-link small">{{ t('home.viewTime') }}<Icon name="arrow" :size="14" /></RouterLink>
          </div>
        </div>
        <EmptyState v-else :title="t('plans.noLogs')" icon="log" />
      </Panel>
    </div>
    <NodeEditor :open="editor.open" :plan-id="plan.id" :node="editor.node" :parent-id="editor.parentId" :kind="editor.kind" @close="editor.open = false" />
    <LogEditor :plan-id="plan.id" :log="editingLog" @close="editingLog = undefined" />
    <TextEditorDialog :open="renaming" :title="t('plans.rename')" :initial-title="plan.title" :initial-description="plan.description" :save="rename" @close="renaming = false" />
    <UiDialog :open="Boolean(categoryTarget)" :title="t(categoryTarget?.kind === 'group' ? 'plans.groupCategory' : categoryTarget?.kind === 'task' ? 'plans.taskCategory' : 'plans.defaultCategory')" :description="categoryTarget?.title" @close="categoryTarget = undefined">
      <form class="stack" @submit.prevent="saveCategory()"><label class="field"><span>{{ t('form.category') }}</span><CategorySelect v-model="categoryId" required /></label><p class="small muted">{{ t(categoryTarget?.kind === 'group' ? 'plans.groupCategoryHelp' : categoryTarget?.kind === 'plan' ? 'plans.planCategoryHelp' : 'plans.categoryScope') }}</p><p v-if="categoryError" class="form-error" role="alert">{{ categoryError }}</p><UiButton v-if="categoryTarget?.kind === 'plan'" @click="saveCategory(true)">{{ t('plans.applyAllCategories') }}</UiButton><div class="dialog-footer"><UiButton type="submit" variant="primary">{{ t('common.save') }}</UiButton></div></form>
    </UiDialog>
  </template>
  <EmptyState v-else :title="t('plans.notFound')" icon="plans"><RouterLink to="/plans" class="text-link">{{ t('common.back') }}</RouterLink></EmptyState>
</template>
<style scoped>
@media (max-width: 480px) {
  .plan-structure-panel :deep(.panel-header) { flex-wrap: wrap; gap: var(--space-2) var(--space-3); }
  .plan-structure-panel .cluster { gap: var(--space-1); }
}
</style>

