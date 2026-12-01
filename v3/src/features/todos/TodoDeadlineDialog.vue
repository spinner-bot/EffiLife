<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { dispatch } from '../../application/runtime'
import { adjacentDay, dateKey, localTimeOccurrences, localTimestamp } from '../../domain/time'
import { rescheduledDeadline } from '../../domain/todo-deadline'
import { nextTodoOccurrence } from '../../domain/todo-recurrence'
import { calendarDate, clock, errorMessage, recordClock, t } from '../../i18n'
import { notify } from '../../ui/state'
import UiButton from '../../ui/UiButton.vue'
import UiDialog from '../../ui/UiDialog.vue'
import type { DeadlineDraft } from './useTodoDeadline'

const props = defineProps<{ draft?: DeadlineDraft; returnFocus: () => HTMLElement | null }>()
const emit = defineEmits<{ close: [] }>()
const local = ref(''), selected = ref(''), error = ref(''), moveSeries = ref(false), busy = ref(false)
watch(() => props.draft, draft => {
  if (!draft) return
  local.value = localTimestamp(draft.original, draft.zone)
  selected.value = ''; error.value = ''; moveSeries.value = false
})
const choices = computed(() => {
  if (!props.draft || !local.value) return []
  try { return localTimeOccurrences(local.value, props.draft.zone) } catch { return [] }
})
const occurrence = computed(() => selected.value || choices.value.find(at => Date.parse(at) === Date.parse(props.draft!.original)) || '')
const candidate = computed(() => choices.value.length === 1 ? choices.value[0] : occurrence.value)
const unchanged = computed(() => props.draft && candidate.value && Date.parse(candidate.value) === Date.parse(props.draft.original)
  && !(moveSeries.value && props.draft.key.base))
const nextDeadline = computed(() => {
  const draft = props.draft, at = candidate.value
  if (!at || !draft?.key.recurrence || draft.key.nextId) return undefined
  const schedule = rescheduledDeadline(draft.key, at, moveSeries.value, draft.zone)
  try { return nextTodoOccurrence({ ...schedule, startAt: draft.original }, at, draft.zone)?.at } catch { return undefined }
})
function label(at: string, zone: string) {
  return calendarDate(dateKey(at, zone), { year: 'numeric' }) + ' · ' + recordClock(at, zone)
}
function tomorrow() {
  const draft = props.draft
  if (!draft) return
  const day = adjacentDay(dateKey(new Date(), draft.zone), 1, draft.zone)
  local.value = day + localTimestamp(draft.original, draft.zone).slice(10)
  selected.value = ''; error.value = ''
}
async function save() {
  const draft = props.draft, at = candidate.value
  if (!draft || busy.value || unchanged.value) return
  if (!at) { error.value = t(choices.value.length ? 'todos.deadlineOccurrence' : 'inbox.missingLocalTime'); return }
  error.value = ''; busy.value = true
  try {
    await dispatch({ type: 'rescheduleTodo', key: draft.key, timeZone: draft.zone, at, moveSeries: moveSeries.value }, draft.operationId)
    notify(t('todos.changedDeadline', { when: label(at, draft.zone) }))
    emit('close')
  } catch (failure) { error.value = errorMessage(failure) } finally { busy.value = false }
}
</script>
<template>
  <UiDialog :open="Boolean(draft)" :title="t('todos.reschedule')" :description="draft?.title" :return-focus="returnFocus" @close="!busy && emit('close')">
    <form v-if="draft" class="stack deadline-form" @submit.prevent="save">
      <p class="small muted">{{ t('todos.previousDeadline', { when: label(draft.original, draft.zone) }) }}</p>
      <label class="field"><span>{{ t('todos.newDeadline') }}</span>
        <input v-model="local" type="datetime-local" step="any" class="input" required @input="selected = ''; error = ''" />
      </label>
      <div class="cluster"><UiButton @click="tomorrow">{{ t('todos.tomorrowSame') }}</UiButton><span class="small muted">{{ draft.zone }}</span></div>
      <label v-if="choices.length > 1" class="field"><span>{{ t('todos.deadlineOccurrence') }}</span>
        <select class="select" required :value="occurrence" @change="selected = ($event.target as HTMLSelectElement).value; error = ''">
          <option value="" disabled>{{ t('todos.deadlineOccurrence') }}</option>
          <option v-for="at in choices" :key="at" :value="at">{{ clock(at, draft.zone, 'shortOffset') }}</option>
        </select>
      </label>
      <div v-if="draft.key.recurrence" class="deadline-rule">
        <p class="small muted">{{ t(draft.key.nextId ? 'todos.existingNext' : 'todos.oneOccurrence') }}</p>
        <label v-if="!draft.key.nextId" class="check-field"><input v-model="moveSeries" type="checkbox" />{{ t('todos.moveSeries') }}</label>
        <p v-if="nextDeadline" class="small deadline-preview">{{ t('todos.nextIfOnTime', { when: label(nextDeadline, draft.zone) }) }}</p>
      </div>
      <p v-if="error" role="alert" class="form-error">{{ error }}</p>
      <div class="dialog-footer"><UiButton :disabled="busy" @click="emit('close')">{{ t('common.cancel') }}</UiButton>
        <UiButton type="submit" variant="primary" :disabled="busy || Boolean(unchanged)">{{ t('common.save') }}</UiButton></div>
    </form>
  </UiDialog>
</template>
<style scoped>
.deadline-form .field, .deadline-form .input { min-width: 0; max-width: 100%; }
.deadline-rule { display: grid; gap: .45rem; }
</style>
