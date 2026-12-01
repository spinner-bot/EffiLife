<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { current } from '../../application/runtime'
import { dailyReview } from '../../domain/weekly-review'
import { duration, exactDuration, t } from '../../i18n'
import Panel from '../../ui/Panel.vue'
import UiButton from '../../ui/UiButton.vue'
import ActivityRow from '../history/ActivityRow.vue'
import { activityRowId, useActivityReturn } from '../history/history-route'

const props = defineProps<{ date: string; week?: string; report?: string }>()
const route = useRoute(), router = useRouter()
const review = computed(() => dailyReview(current.value, props.date))
const page = computed(() => typeof route.query.dayPage === 'string' && /^[1-9]\d{0,5}$/.test(route.query.dayPage) ? Number(route.query.dayPage) : 0)
const visible = computed(() => review.value.events.slice(0, 3 + page.value * 20))
const remaining = computed(() => review.value.events.length - visible.value.length)
function setPage(next: number) {
  return router.replace({ name: 'time', query: { ...route.query, dayPage: next ? String(next) : undefined } })
}
const origin = computed(() => ({ from: 'daily', date: props.date, week: props.week, report: props.report, dayPage: page.value ? String(page.value) : undefined }))
useActivityReturn('daily')
</script>
<template>
  <Panel class="daily-review" :title="t('daily.title')">
    <div class="panel-body">
      <dl class="daily-totals">
        <div><dt>{{ t('stats.recorded') }}</dt><dd :title="exactDuration(review.minutes)">{{ duration(review.minutes) }}</dd></div>
        <div><dt>{{ t('history.log') }}</dt><dd>{{ review.logs }}</dd></div>
        <div><dt>{{ t('history.todo') }}</dt><dd>{{ review.todos }}</dd></div>
      </dl>
      <p v-if="review.reference" class="small muted reference">{{ t('weekly.reference', { value: exactDuration(review.reference) }) }}</p>
    </div>
    <ActivityRow v-for="entry in visible" :id="activityRowId(entry, 'daily')" :key="activityRowId(entry, 'daily')" :entry="entry" :origin="origin" />
    <div v-if="remaining || page" class="cluster daily-actions">
      <UiButton v-if="remaining" variant="ghost" @click="setPage(page + 1)">{{ t('daily.more', { count: remaining }) }}</UiButton>
      <UiButton v-if="page" variant="ghost" @click="setPage(0)">{{ t('daily.less') }}</UiButton>
    </div>
  </Panel>
</template>
<style scoped>
.daily-totals { display: flex; flex-wrap: wrap; gap: .75rem 2rem; margin: 0; }
.daily-totals dt { font-size: .82rem; color: var(--muted); }
.daily-totals dd { margin: .15rem 0 0; font-size: 1.2rem; font-weight: 650; font-variant-numeric: tabular-nums; }
.reference { margin: .6rem 0 0; }
.daily-actions { padding: .5rem var(--space-5); }
</style>
