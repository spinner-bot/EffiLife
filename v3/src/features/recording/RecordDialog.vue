<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { current, dispatch } from '../../application/runtime'
import { DomainError } from '../../domain/errors'
import { effectivePlanCategory } from '../../domain/plans'
import { referenceFor, minutesBetween, zonedInstant } from '../../domain/time'
import { activeTodo } from '../../domain/todos'
import { newItemCategory } from '../../domain/category-default'
import { dateTimeInput, defaultRecordEnd, parseDateTimeInput } from '../../ui/datetime'
import { recordReturnFocus, recording, confirmAction, notify } from '../../ui/state'
import { t, exactDuration, recordClock, errorMessage } from '../../i18n'
import { recentStandaloneActions, type RecentAction } from '../../domain/recent-actions'
import CategoryBadge from '../categories/CategoryBadge.vue'
import { recordingTaskOptions } from './task-options'
import CategorySelect from '../categories/CategorySelect.vue'
import UiDialog from '../../ui/UiDialog.vue'
import UiButton from '../../ui/UiButton.vue'
import Icon from '../../ui/Icon.vue'

function standaloneCategory() {
  const categories = current.value.categories
  return categories.find(item => item.id === recording.categoryId)?.id || newItemCategory(current.value)
}
const zone = ref(current.value.preferences.timeZone)
const exactStart = ref<string>()
const exactEnd = ref<string>()
const blank = (endAt = '') => ({
  title: '', content: '', target: '', planId: '', taskId: '', todoId: '', categoryId: standaloneCategory(),
  startAt: '', endAt,
  withTime: true, complete: false, reference: false,
})
const form = reactive(blank())
const error = ref('')
const durationInput = ref('')
const saving = ref(false)
let initial = ''
let operationId = ''
const plans = computed(() => current.value.plans.filter(plan => !plan.archivedAt))
const plan = computed(() => plans.value.find(item => item.id === form.planId))
const todos = computed(() => current.value.todos.filter(todo => activeTodo(todo) || todo.id === recording.todoId))
const todo = computed(() => todos.value.find(item => item.id === form.todoId))
const tasks = computed(() => plan.value ? recordingTaskOptions(plan.value) : [])
const recent = computed(() => recording.open && !form.target
  ? recentStandaloneActions(current.value, recording.categoryId || undefined) : [])
function reuse(action: RecentAction) {
  form.title = action.title
  form.categoryId = action.categoryId
}
function startInstant() { return parseDateTimeInput(form.startAt, zone.value, exactStart.value) }
function endInstant() { return parseDateTimeInput(form.endAt, zone.value, exactEnd.value) }
const reference = computed(() => {
  try { return referenceFor(current.value, endInstant()) } catch { return undefined }
})
const elapsed = computed(() => {
  try { return minutesBetween(startInstant(), endInstant()) } catch { return 0 }
})
watch(elapsed, minutes => { durationInput.value = minutes > 0 ? String(Number(minutes.toFixed(6))) : '' }, { flush: 'sync' })
watch(() => recording.sequence, () => {
  const now = new Date().toISOString()
  zone.value = current.value.preferences.timeZone
  const endAt = defaultRecordEnd(now, zone.value, recording.date)
  exactStart.value = undefined
  exactEnd.value = zonedInstant(endAt, zone.value, now)
  Object.assign(form, blank(endAt), { planId: recording.planId, taskId: recording.taskId, todoId: recording.todoId, target: recording.planId ? 'plan:' + recording.planId : recording.todoId ? 'todo:' + recording.todoId : '' })
  if (recording.planId) {
    const selected = plans.value.find(item => item.id === recording.planId)
    if (selected) form.categoryId = effectivePlanCategory(current.value, selected, recording.taskId || undefined)
  }
  if (recording.todoId) { const selected = current.value.todos.find(item => item.id === recording.todoId); if (selected) { form.categoryId = selected.categoryId; form.title = selected.title } }
  durationInput.value = ''
  initial = JSON.stringify(form)
  operationId = crypto.randomUUID()
  error.value = ''
})
function changeContext() {
  form.planId = form.target.startsWith('plan:') ? form.target.slice(5) : ''
  form.todoId = form.target.startsWith('todo:') ? form.target.slice(5) : ''
  form.taskId = ''
  const selected = current.value.todos.find(item => item.id === form.todoId)
  form.title = selected?.title || ''
  form.categoryId = plan.value ? effectivePlanCategory(current.value, plan.value) : selected?.categoryId || standaloneCategory()
  if (!form.planId) form.withTime = true
  form.complete = false
}
function changeTask() {
  if (plan.value) form.categoryId = effectivePlanCategory(current.value, plan.value, form.taskId || undefined)
  form.complete = false
}
function useReference() {
  const selected = reference.value
  if (!selected) return
  exactStart.value = selected.startAt
  exactEnd.value = selected.endAt
  form.startAt = dateTimeInput(selected.startAt, zone.value)
  form.endAt = dateTimeInput(selected.endAt, zone.value)
  form.withTime = true
  form.reference = true
}
function setDuration(event: Event) {
  durationInput.value = (event.target as HTMLInputElement).value
  const minutes = Number(durationInput.value)
  if (!Number.isFinite(minutes) || minutes <= 0 || !form.endAt) return
  try {
    const start = new Date(Date.parse(endInstant()) - Math.round(minutes * 60000)).toISOString()
    exactStart.value = start
    form.startAt = dateTimeInput(start, zone.value)
    form.reference = false
  } catch (failure) { error.value = errorMessage(failure) }
}
async function close() {
  if (saving.value) return
  if (JSON.stringify(form) !== initial && !await confirmAction(t('common.discardConfirm'), t('common.discardBody'))) return
  recording.open = false
}
async function save() {
  error.value = ''
  saving.value = true
  try {
    const endAt = endInstant()
    const enteredMinutes = Number(durationInput.value)
    if (form.withTime && (!Number.isFinite(enteredMinutes) || enteredMinutes <= 0 || elapsed.value <= 0 || Math.abs(enteredMinutes - elapsed.value) > 1e-6)) throw new DomainError('validation.durationMismatch')
    await dispatch({
      type: 'recordAction', title: form.title || undefined, content: form.content,
      planId: form.planId || undefined, taskId: form.taskId || undefined,
      todoId: form.todoId || undefined, completeTodo: Boolean(form.todoId && form.complete),
      categoryId: form.categoryId, completeTask: Boolean(form.taskId && form.complete),
      occurredAt: endAt,
      startAt: form.withTime ? startInstant() : undefined,
      endAt: form.withTime ? endAt : undefined,
      expectedMinutes: form.withTime ? enteredMinutes : undefined,
      timing: form.reference ? 'confirmed-reference' : 'actual',
    }, operationId)
    recording.open = false
    notify(t('record.saved'))
  } catch (failure) { error.value = errorMessage(failure) } finally { saving.value = false }
}
</script>
<template>
  <UiDialog :open="recording.open" :return-focus="recordReturnFocus" :title="t('record.title')" :description="t('record.subtitle')" @close="close">
    <form class="stack" @submit.prevent="save">
      <div class="form-grid">
        <label class="field"><span>{{ t('record.context') }}</span><select v-model="form.target" class="select" @change="changeContext"><option value="">{{ t('form.noPlan') }}</option><optgroup v-if="plans.length" :label="t('nav.plans')"><option v-for="item in plans" :key="item.id" :value="'plan:' + item.id">{{ item.title }}</option></optgroup><optgroup v-if="todos.length" :label="t('nav.todos')"><option v-for="item in todos" :key="item.id" :value="'todo:' + item.id">{{ item.title }}</option></optgroup></select></label>
        <label v-if="plan" class="field"><span>{{ t('form.task') }}</span><select v-model="form.taskId" class="select" @change="changeTask"><option value="">{{ t('form.planNote') }}</option><option v-for="item in tasks" :key="item.id" :value="item.id">{{ item.label }}</option></select></label>
        <label v-else class="field"><span>{{ t('form.title') }}</span><input v-model="form.title" class="input" required /></label>
      </div>
      <section v-if="recent.length" class="recent-actions" aria-labelledby="recent-actions-heading">
        <p id="recent-actions-heading" class="small muted">{{ t('record.recentActions') }}</p>
        <div class="recent-choices">
          <button v-for="action in recent" :key="action.id" type="button" class="recent-choice" :title="action.title" :aria-pressed="form.title === action.title && form.categoryId === action.categoryId" @click="reuse(action)">
            <CategoryBadge :category-id="action.categoryId" /><span class="recent-name">{{ action.title }}</span>
          </button>
        </div>
      </section>
      <label class="field"><span>{{ t('form.content') }}</span><textarea v-model="form.content" class="textarea" :placeholder="t('form.contentPlaceholder')" :required="!form.taskId && Boolean(form.planId)" /></label>
      <label class="field"><span>{{ t('form.category') }}</span><CategorySelect v-model="form.categoryId" required /></label>
      <label v-if="plan" class="check-field"><input v-model="form.withTime" type="checkbox" /><span>{{ t(form.reference ? 'record.withReferenceTime' : 'form.withTime') }}</span></label>
      <label v-if="!form.withTime" class="field"><span>{{ t('form.logTime') }}</span><input v-model="form.endAt" class="input" type="datetime-local" required /></label>
      <div v-if="form.withTime" class="stack">
        <div class="form-grid">
          <label class="field"><span>{{ t('form.start') }}</span><input v-model="form.startAt" class="input" type="datetime-local" required @input="form.reference = false" /></label>
          <label class="field"><span>{{ t('form.end') }}</span><input v-model="form.endAt" class="input" type="datetime-local" required @input="form.reference = false" /></label>
          <label class="field"><span>{{ t(form.reference ? 'record.referenceDurationLabel' : 'form.duration') }} · {{ t('common.minutes', { value: '' }).trim() }}</span><input class="input" type="number" min="0" step="any" :value="durationInput" required @input="setDuration" /></label>
        </div>
        <div v-if="reference" class="notice stack"><p>{{ Number.isInteger(reference.minutes) ? t('record.reference', { minutes: reference.minutes }) : t('record.referencePrecise', { duration: exactDuration(reference.minutes) }) }}</p><UiButton variant="ghost" @click="useReference"><Icon name="timer" :size="17" />{{ t('record.useReference') }}</UiButton></div>
        <p v-if="elapsed > 0" class="small muted" aria-live="polite"><span v-if="form.reference">{{ t('record.referenceConfirmed') }} · </span>{{ exactDuration(elapsed) }}<br>{{ recordClock(startInstant(), zone) }} – {{ recordClock(endInstant(), zone) }}</p>
      </div>
      <label v-if="form.taskId" class="check-field"><input v-model="form.complete" type="checkbox" /><span>{{ t('form.markComplete') }}</span></label>
      <label v-if="todo && todo.status !== 'completed'" class="check-field"><input v-model="form.complete" type="checkbox" /><span>{{ t('record.completeTodo') }}</span></label>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <div class="dialog-footer"><UiButton :disabled="saving" @click="close">{{ t('common.cancel') }}</UiButton><UiButton type="submit" variant="primary" :disabled="saving"><Icon name="check" :size="18" />{{ t('common.save') }}</UiButton></div>
    </form>
  </UiDialog>
</template>
<style scoped>
.recent-actions { min-width: 0; }
.recent-actions > p { margin: 0 0 .35rem; }
.recent-choices { display: flex; align-items: stretch; gap: .4rem; overflow-x: auto; padding: .18rem; }
.recent-choice { display: flex; align-items: center; flex: 0 0 auto; gap: .35rem; min-height: 2.5rem; max-width: 100%; padding: .35rem .65rem; border-radius: var(--radius-sm); border: 1px solid var(--line); background: var(--surface); color: var(--ink); cursor: pointer; }
.recent-choice[aria-pressed="true"] { color: var(--accent-text); border-color: var(--accent); background: var(--subtle); }
.recent-choice:hover, .recent-choice:focus-visible { background: var(--subtle); border-color: var(--accent); }
.recent-choice:focus-visible { outline: 2px solid var(--accent); outline-offset: -3px; }
.recent-choice .category-badge { max-width: min(8rem, 35vw); margin: 0; }
.recent-name { min-width: 0; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; text-align: start; }
</style>

