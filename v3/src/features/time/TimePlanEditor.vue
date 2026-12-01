<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { TimePlan } from '../../domain/models'
import { current, dispatch } from '../../application/runtime'
import { availableTimePlanName, planningOf } from '../../domain/time-planning'
import { t, categoryName, errorMessage, exactDuration } from '../../i18n'
import { confirmAction } from '../../ui/state'
import CategorySelect from '../categories/CategorySelect.vue'
import UiDialog from '../../ui/UiDialog.vue'
import UiButton from '../../ui/UiButton.vue'
import Icon from '../../ui/Icon.vue'
const props = defineProps<{ open: boolean; plan?: TimePlan; copyOf?: TimePlan; date: string }>()
const emit = defineEmits<{ close: [] }>()
type TimeUnit = 'hours' | 'minutes'
interface BudgetRow { categoryId: string; amount: number | ''; originalMinutes?: number }
const unit = ref<TimeUnit>('hours')
const displayAmount = (minutes: number, displayUnit: TimeUnit) => displayUnit === 'hours' ? minutes / 60 : minutes

function targetMinutes(row: BudgetRow) {
  // A decimal hour display cannot represent every stored minute value exactly.
  if (row.originalMinutes !== undefined && row.amount === displayAmount(row.originalMinutes, unit.value)) return row.originalMinutes
  return Number(row.amount) * (unit.value === 'hours' ? 60 : 1)
}
function changeUnit(event: Event) {
  const next = (event.target as HTMLSelectElement).value as TimeUnit
  for (const row of form.items) {
    if (row.amount === '') continue
    const minutes = targetMinutes(row)
    row.originalMinutes = minutes
    row.amount = displayAmount(minutes, next)
  }
  unit.value = next
}
function draftContents() {
  return JSON.stringify({ ...form, items: form.items.map(row => ({ categoryId: row.categoryId, minutes: row.amount === '' ? '' : targetMinutes(row) })) })
}
const form = reactive({ name: '', mode: 'allocation' as TimePlan['mode'], items: [] as BudgetRow[], backgroundCategoryId: 'life', makeDefault: false, useForDate: false })
const error = ref('')
const help = ref<'default' | 'date'>()
const protectedDefault = computed(() => Boolean(props.plan && planningOf(current.value).rules.some(rule => rule.kind === 'default' && rule.planId === props.plan!.id)))
const busy = ref(false)
let initial = ''
let operationId = ''
const totalMinutes = computed(() => form.items.reduce((sum, item) => sum + targetMinutes(item), 0))
let copyBase = '', suggestedName = '', defaultAtOpen = false
watch(() => props.open, value => {
  if (!value) return
  const plan = props.plan || props.copyOf
  const planning = planningOf(current.value)
  copyBase = props.copyOf ? t('planning.copyName', { name: props.copyOf.name }) : ''
  suggestedName = copyBase ? availableTimePlanName(planning.plans, copyBase) : ''
  defaultAtOpen = protectedDefault.value
  unit.value = plan?.items.some(item => item.minutes % 15 !== 0) ? 'minutes' : 'hours'
  Object.assign(form, {
    name: suggestedName || plan?.name || '', mode: plan?.mode || 'allocation',
    items: plan ? plan.items.map(item => ({ categoryId: item.categoryId, amount: displayAmount(item.minutes, unit.value), originalMinutes: item.minutes })) : current.value.categories.map(category => ({ categoryId: category.id, amount: 0 })),
    backgroundCategoryId: plan?.backgroundCategoryId || 'life',
    makeDefault: !planning.plans.length || defaultAtOpen,
    useForDate: !plan,
  })
  error.value = ''; initial = draftContents(); operationId = crypto.randomUUID()
})
function addItem() {
  const category = current.value.categories.find(item => !form.items.some(row => row.categoryId === item.id))
  if (category) form.items.push({ categoryId: category.id, amount: 0 })
}
async function close() {
  if (busy.value) return
  if (draftContents() !== initial && !await confirmAction(t('common.discardConfirm'), t('common.discardBody'))) return
  emit('close')
}
async function save() {
  busy.value = true; error.value = ''
  try {
    await dispatch({ type: 'saveTimePlan', timePlanId: props.plan?.id, name: form.name, copyNameBase: form.name.trim() === suggestedName ? copyBase : undefined, mode: form.mode, items: form.items.map(item => ({ categoryId: item.categoryId, minutes: targetMinutes(item) })), backgroundCategoryId: form.backgroundCategoryId, makeDefault: form.makeDefault && !defaultAtOpen, useForDate: form.useForDate ? props.date : undefined }, operationId)
    emit('close')
  } catch (failure) { error.value = errorMessage(failure) } finally { busy.value = false }
}
</script>
<template>
  <UiDialog :open="open" :title="t(copyOf ? 'planning.copy' : plan ? 'planning.edit' : 'planning.create')" :description="copyOf ? t('planning.copyHelp', { name: copyOf.name }) : t('planning.editorHelp')" @close="close">
    <form class="stack" @submit.prevent="save">
      <label class="field"><span>{{ t('form.title') }}</span><input v-model="form.name" class="input" required /></label>
      <label class="field"><span>{{ t('planning.mode') }}</span><select v-model="form.mode" class="select"><option value="allocation">{{ t('planning.allocation') }}</option><option value="partition">{{ t('planning.partition') }}</option></select></label>
      <label class="cluster spread"><span class="small">{{ t('planning.targetUnit') }}</span>
        <select class="select budget-unit" :aria-label="t('planning.targetUnit')" :value="unit" @change="changeUnit">
          <option value="hours">{{ t('planning.hoursUnit') }}</option><option value="minutes">{{ t('planning.minutesUnit') }}</option>
        </select>
      </label>
      <div v-for="(item, index) in form.items" :key="index" class="budget-input-row">
        <label class="field"><span class="sr-only">{{ t('form.category') }} {{ index + 1 }}</span><CategorySelect v-model="item.categoryId" required /></label>
        <label class="field"><span class="sr-only">{{ categoryName(current.categories.find(category => category.id === item.categoryId)!) }} {{ t(unit === 'hours' ? 'planning.targetHours' : 'planning.targetMinutes') }}</span><input v-model.number="item.amount" class="input" type="number" min="0" step="any" required /></label>
        <UiButton variant="ghost" icon :aria-label="t('planning.removeItem') + ' ' + (index + 1)" @click="form.items.splice(index, 1)"><Icon name="close" :size="17" /></UiButton>
      </div>
      <div class="cluster spread"><UiButton variant="ghost" :disabled="form.items.length >= current.categories.length" @click="addItem"><Icon name="plus" :size="16" />{{ t('planning.addItem') }}</UiButton><span class="muted small">{{ t('planning.totalDuration', { duration: exactDuration(totalMinutes) }) }}</span></div>
      <p v-if="totalMinutes > 24 * 60" class="notice">{{ t('planning.overbooked') }}</p>
      <label v-if="form.mode === 'partition'" class="field"><span>{{ t('planning.background') }}</span><CategorySelect v-model="form.backgroundCategoryId" :allowed="form.items.map(item => item.categoryId)" @created="id => form.items.push({ categoryId: id, amount: 0 })" required /></label>
      <p v-if="form.mode === 'partition'" class="notice">{{ t('planning.partitionHelp') }}</p>
      <div class="cluster"><label class="check-field"><input v-model="form.makeDefault" type="checkbox" :disabled="protectedDefault || !planningOf(current).plans.length" />{{ t('planning.makeDefault') }}</label><UiButton variant="ghost" icon :aria-label="t('planning.defaultHelpTitle')" @click="help = 'default'"><Icon name="help" :size="17" /></UiButton></div>
      <div class="cluster"><label class="check-field"><input v-model="form.useForDate" type="checkbox" />{{ t('planning.useForDate') }}</label><UiButton variant="ghost" icon :aria-label="t('planning.dateHelpTitle')" @click="help = 'date'"><Icon name="help" :size="17" /></UiButton></div>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <div class="dialog-footer"><UiButton :disabled="busy" @click="close">{{ t('common.cancel') }}</UiButton><UiButton type="submit" variant="primary" :disabled="busy">{{ t('common.save') }}</UiButton></div>
    </form>
  </UiDialog>
  <UiDialog :open="Boolean(help)" :title="t(help === 'default' ? 'planning.defaultHelpTitle' : 'planning.dateHelpTitle')" @close="help = undefined"><p>{{ t(help === 'default' ? 'planning.defaultHelp' : 'planning.dateHelp', { date }) }}</p><p class="muted small" style="margin-top: 1rem">{{ t('planning.optionsHelp') }}</p><div class="dialog-footer"><UiButton @click="help = undefined">{{ t('common.close') }}</UiButton></div></UiDialog>
</template>
<style scoped>
.budget-unit { width: auto; }
</style>

