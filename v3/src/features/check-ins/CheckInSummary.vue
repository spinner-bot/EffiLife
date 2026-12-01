<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { current } from '../../application/runtime'
import { checkInWeek, goalKey } from '../../domain/check-ins'
import { t, categoryName } from '../../i18n'
import Icon from '../../ui/Icon.vue'
import Panel from '../../ui/Panel.vue'

const props = defineProps<{ date: string }>()
const rows = computed(() => {
  if (!current.value.checkIns?.length) return []
  return checkInWeek(current.value, props.date).goals.slice(0, 3).map(row => ({
    key: goalKey(row.goal.kind, row.goal.targetId),
    title: row.goal.kind === 'category'
      ? categoryName(current.value.categories.find(item => item.id === row.goal.targetId)!)
      : current.value.plans.find(item => item.id === row.goal.targetId)!.title,
    days: row.count, target: row.goal.daysPerWeek,
  }))
})
</script>
<template>
  <Panel :title="t('checkins.overview')">
    <template #actions><RouterLink to="/check-ins" class="text-link">{{ t('checkins.title') }}<Icon name="arrow" :size="16" /></RouterLink></template>
    <div class="panel-body stack">
      <div v-for="row in rows" :key="row.key" class="category-row"><span>{{ row.title }}</span><strong>{{ t('checkins.count', { count: row.days, goal: row.target }) }}</strong></div>
      <p v-if="!rows.length" class="small muted">{{ t('checkins.help') }}</p>
    </div>
  </Panel>
</template>
