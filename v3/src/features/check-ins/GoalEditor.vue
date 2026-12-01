<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { CheckInGoal } from '../../domain/models'
import { goalKey } from '../../domain/check-ins'
import { current, dispatch } from '../../application/runtime'
import { t, categoryName, errorMessage } from '../../i18n'
import UiDialog from '../../ui/UiDialog.vue'
import UiButton from '../../ui/UiButton.vue'

const props = defineProps<{ open: boolean; goal?: CheckInGoal }>()
const emit = defineEmits<{ close: [] }>()
const selected = ref(''), days = ref(3), busy = ref(false), error = ref('')
const options = computed(() => {
  const categories = current.value.categories.map(item => ({ kind: 'category' as const, id: item.id, title: categoryName(item) }))
  const plans = current.value.plans.filter(item => !item.archivedAt || props.goal?.targetId === item.id)
    .map(item => ({ kind: 'plan' as const, id: item.id, title: item.title }))
  return [...categories, ...plans].filter(item => {
    if (props.goal) return item.kind === props.goal.kind && item.id === props.goal.targetId
    return !current.value.checkIns?.some(goal => goal.kind === item.kind && goal.targetId === item.id)
  })
})
watch(() => props.open, open => {
  if (!open) return
  const first = options.value[0]
  selected.value = first ? goalKey(first.kind, first.id) : ''
  days.value = props.goal?.daysPerWeek ?? 3
  error.value = ''
})
async function save() {
  const item = options.value.find(item => goalKey(item.kind, item.id) === selected.value)
  if (!item || busy.value) return
  busy.value = true
  try {
    await dispatch({ type: 'setCheckInGoal', kind: item.kind, targetId: item.id, daysPerWeek: days.value })
    emit('close')
  } catch (failure) { error.value = errorMessage(failure) } finally { busy.value = false }
}
</script>
<template>
  <UiDialog :open="open" :title="t(goal ? 'checkins.edit' : 'checkins.add')" @close="emit('close')">
    <form class="stack" @submit.prevent="save">
      <label class="field"><span>{{ t('checkins.target') }}</span><select v-model="selected" class="select" :disabled="Boolean(goal)" required>
        <optgroup v-for="kind in (['category','plan'] as const)" :key="kind" :label="t(kind === 'plan' ? 'nav.plans' : 'form.category')">
          <option v-for="item in options.filter(item => item.kind === kind)" :key="item.id" :value="goalKey(item.kind,item.id)">{{ item.title }}</option>
        </optgroup>
      </select></label>
      <label class="field"><span>{{ t('checkins.frequency') }}</span><input v-model.number="days" class="input" type="number" min="1" max="7" step="1" required /></label>
      <p v-if="!options.length" class="small muted">{{ t('checkins.noTargets') }}</p>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <div class="dialog-footer"><UiButton @click="emit('close')">{{ t('common.cancel') }}</UiButton><UiButton type="submit" variant="primary" :disabled="busy || !selected">{{ t('common.save') }}</UiButton></div>
    </form>
  </UiDialog>
</template>
