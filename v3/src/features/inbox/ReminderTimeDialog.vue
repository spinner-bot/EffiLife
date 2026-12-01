<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { current, dispatch } from '../../application/runtime'
import type { InboxMessage } from '../../domain/inbox'
import { dateKey, localTimeOccurrences } from '../../domain/time'
import { calendarDate, clock, errorMessage, t } from '../../i18n'
import { dateTimeInput } from '../../ui/datetime'
import UiButton from '../../ui/UiButton.vue'
import UiDialog from '../../ui/UiDialog.vue'

const props = defineProps<{ message?: InboxMessage; returnFocus: () => HTMLElement | null }>()
const emit = defineEmits<{ close: []; saved: [instant: string] }>()
const local = ref(''), zone = ref('UTC'), selected = ref(''), error = ref(''), busy = ref(false)
watch(() => props.message, message => {
  if (!message) return
  zone.value = current.value.preferences.timeZone
  local.value = message.snoozedUntil ? dateTimeInput(message.snoozedUntil, zone.value) : ''
  selected.value = ''; error.value = ''
})
const choices = computed(() => {
  if (!local.value) return []
  try { return localTimeOccurrences(local.value, zone.value) } catch { return [] }
})
const original = computed(() => {
  const previous = props.message?.snoozedUntil
  return previous && dateTimeInput(previous, zone.value) === local.value ? previous : undefined
})
function matchesOriginalMinute(value: string) {
  return original.value !== undefined && Math.floor(Date.parse(value) / 60_000) === Math.floor(Date.parse(original.value) / 60_000)
}
const occurrence = computed(() => selected.value || choices.value.find(matchesOriginalMinute) || '')
const deadline = computed(() => {
  const at = props.message?.deadline
  return at ? calendarDate(dateKey(at, zone.value), { year: 'numeric' }) + ' · ' + clock(at, zone.value, 'shortOffset') : ''
})
async function save() {
  const message = props.message
  if (!message || busy.value) return
  const candidate = choices.value.length === 1 ? choices.value[0] : occurrence.value
  if (!candidate) { error.value = t(choices.value.length ? 'inbox.chooseOccurrence' : 'inbox.missingLocalTime'); return }
  const at = original.value && matchesOriginalMinute(candidate) ? original.value : candidate
  busy.value = true; error.value = ''
  try {
    const { todoId, version, stage, deadline } = message
    await dispatch({ type: 'scheduleReminder', reminder: { todoId, version, stage, deadline }, at })
    emit('saved', at)
  } catch (failure) { error.value = errorMessage(failure) } finally { busy.value = false }
}
</script>
<template>
  <UiDialog :open="Boolean(message)" :title="t('inbox.chooseTime')" :description="message?.title" :return-focus="returnFocus" @close="!busy && emit('close')">
    <form class="stack" @submit.prevent="save">
      <label class="field"><span>{{ t('inbox.wakeAt') }}</span>
        <input v-model="local" class="input" type="datetime-local" required @input="selected = ''; error = ''" />
      </label>
      <p class="small muted">{{ t('inbox.chooseZone', { zone }) }} <template v-if="message?.stage === 'upcoming'">{{ t('inbox.deadlineLimit', { when: deadline }) }}</template></p>
      <label v-if="choices.length > 1" class="field"><span>{{ t('inbox.chooseOccurrence') }}</span>
        <select class="select" :value="occurrence" required @change="selected = ($event.target as HTMLSelectElement).value; error = ''">
          <option value="" disabled>{{ t('inbox.chooseOccurrence') }}</option>
          <option v-for="value in choices" :key="value" :value="value">{{ clock(value, zone, 'shortOffset') }}</option>
        </select>
      </label>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <div class="dialog-footer"><UiButton :disabled="busy" @click="emit('close')">{{ t('common.cancel') }}</UiButton><UiButton variant="primary" type="submit" :disabled="busy">{{ t('common.save') }}</UiButton></div>
    </form>
  </UiDialog>
</template>
