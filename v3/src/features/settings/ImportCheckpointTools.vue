<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { exportArchive } from '../../adapters/archive'
import { restoreWorkspace, service, workspace } from '../../application/runtime'
import type { ImportCheckpoint } from '../../application/workspace-replacement'
import { DomainError } from '../../domain/errors'
import { dateKey } from '../../domain/time'
import { workspaceCounts } from '../../domain/workspace-counts'
import { calendarDate, clock, errorMessage, t } from '../../i18n'
import { saveDataFile } from '../../platform/files'
import Icon from '../../ui/Icon.vue'
import UiButton from '../../ui/UiButton.vue'
import UiDialog from '../../ui/UiDialog.vue'
import { notify } from '../../ui/state'

const props = defineProps<{ recovery?: boolean; disabled?: boolean }>()
const opener = ref<InstanceType<typeof UiButton>>()
function returnFocus(): HTMLElement | null { return opener.value?.$el ?? null }
const available = ref(false), busy = ref(false), error = ref(''), outdated = ref(false)
const review = shallowRef<{ copy: ImportCheckpoint; revision: number | null; current?: ReturnType<typeof workspaceCounts> }>()
const stale = computed(() => outdated.value || Boolean(review.value && workspace.value && review.value.revision !== workspace.value.revision))
const counts = computed(() => review.value && workspaceCounts(review.value.copy.workspace))
const rows = [
  ['plans', 'nav.plans'], ['tasks', 'form.task'], ['logs', 'plans.logs'], ['records', 'time.records'],
  ['todos', 'nav.todos'], ['checkIns', 'checkins.title'],
] as const
function count(values: ReturnType<typeof workspaceCounts>, key: typeof rows[number][0]) {
  return values[key] + (key === 'plans' ? values.archivedPlans : 0)
}
const examples = computed(() => {
  if (!review.value) return []
  const { plans, todos, records } = review.value.copy.workspace
  return [...new Set([plans.at(-1)?.title, todos.at(-1)?.title, records.at(-1)?.title].filter(Boolean))]
})
const savedAt = computed(() => {
  if (!review.value) return ''
  const { savedAt, workspace: copy } = review.value.copy
  const zone = copy.preferences.timeZone
  return calendarDate(dateKey(savedAt, zone), { year: 'numeric' }) + ' · ' + clock(savedAt, zone, 'shortOffset')
})
watch(() => workspace.value?.revision, async (_, __, onCleanup) => {
  let live = true
  onCleanup(() => { live = false })
  try {
    const exists = await service.repository.hasImportCheckpoint()
    if (live) available.value = exists
  } catch { if (live) available.value = true }
}, { immediate: true })

async function inspect() {
  if (busy.value) return
  busy.value = true
  try {
    const copy = await service.repository.readImportCheckpoint()
    if (!copy) {
      available.value = false; review.value = undefined
      notify(t('settings.checkpointMissing'))
      return
    }
    const current = await service.read().catch(failure => {
      if (!props.recovery) throw failure
      return undefined
    })
    review.value = { copy, current: current && workspaceCounts(current), revision: current?.revision ?? null }
    error.value = ''; outdated.value = false
  } catch (failure) { notify(errorMessage(failure), 'error') }
  finally { busy.value = false }
}
async function restore() {
  if (!review.value || busy.value || stale.value) return
  busy.value = true; error.value = ''
  try {
    await restoreWorkspace({ id: review.value.copy.id, currentRevision: review.value.revision })
    review.value = undefined
    notify(t('settings.restored'))
  } catch (failure) {
    if (failure instanceof DomainError && failure.code === 'storage.checkpointChanged') outdated.value = true
    else error.value = errorMessage(failure)
  } finally { busy.value = false }
}
async function download() {
  if (!review.value || busy.value) return
  busy.value = true; error.value = ''
  try {
    const archive = await exportArchive(review.value.copy.workspace, __APP_VERSION__)
    const name = archive.filename.replace('EffiLife-', 'EffiLife-before-import-')
    if (await saveDataFile(archive.bytes, name)) notify(t('settings.exported'))
  } catch (failure) { error.value = errorMessage(failure) } finally { busy.value = false }
}
</script>
<template>
  <UiButton v-if="available" ref="opener" variant="ghost" :disabled="disabled || busy" @click="inspect"><Icon name="archive" :size="18" />{{ t('settings.checkpoint') }}</UiButton>
  <UiDialog :open="Boolean(review)" :title="t('settings.checkpoint')" :description="t('settings.checkpointBody')" :return-focus="returnFocus" @close="() => { if (!busy) review = undefined }">
    <div v-if="review && counts" class="stack">
      <p class="small muted"><time :datetime="review.copy.savedAt">{{ t('settings.checkpointAt', { time: savedAt }) }}</time></p>
      <table class="checkpoint-counts"><thead><tr><th scope="col">{{ t('settings.checkpointContents') }}</th><th scope="col">{{ t('settings.checkpointCurrent') }}</th><th scope="col">{{ t('settings.checkpointCopy') }}</th></tr></thead>
        <tbody><tr v-for="[key, label] in rows" :key="key"><th scope="row">{{ t(label) }}</th><td>{{ review.current ? count(review.current, key) : '—' }}</td><td>{{ count(counts, key) }}</td></tr></tbody>
      </table>
      <p v-if="!review.current" class="notice">{{ t('settings.checkpointUnreadable') }}</p>
      <div v-if="examples.length" class="small"><strong>{{ t('settings.checkpointSample') }}</strong><ul class="checkpoint-examples"><li v-for="name in examples" :key="name">{{ name }}</li></ul></div>
      <p v-if="stale || error" role="alert" class="form-error">{{ stale ? t('storage.checkpointChanged') : error }}</p>
      <div class="dialog-footer checkpoint-actions"><UiButton :disabled="busy" @click="review = undefined">{{ t('common.cancel') }}</UiButton>
        <UiButton :disabled="busy" @click="download">{{ t('settings.checkpointExport') }}</UiButton>
        <UiButton v-if="stale" variant="primary" :disabled="busy" @click="inspect">{{ t('settings.checkpointRefresh') }}</UiButton>
        <UiButton v-else variant="primary" :disabled="busy" @click="restore">{{ t('settings.checkpointRestore') }}</UiButton></div>
    </div>
  </UiDialog>
</template>
<style scoped>
.checkpoint-counts { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; font-size: .9rem; }
.checkpoint-counts th, .checkpoint-counts td { padding: .4rem .25rem; text-align: end; border-bottom: 1px solid var(--line); }
.checkpoint-counts th:first-child { text-align: start; }
.checkpoint-counts tbody th { font-weight: 450; }
.checkpoint-examples { display: flex; flex-wrap: wrap; gap: .2rem 1.25rem; padding-inline-start: 1.2rem; overflow-wrap: anywhere; }
.checkpoint-actions { flex-wrap: wrap; padding-top: .75rem; }
@media (max-width: 480px) {
  .checkpoint-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .5rem; }
  .checkpoint-actions > :last-child { grid-column: 1 / -1; }
}
@media (max-width: 370px) {
  .checkpoint-actions { grid-template-columns: 1fr; }
}
</style>
