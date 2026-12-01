<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { current } from '../../application/runtime'
import type { Plan } from '../../domain/models'
import { effectivePlanCategory } from '../../domain/plans'
import { t } from '../../i18n'
import { openRecord } from '../../ui/state'
import Icon from '../../ui/Icon.vue'
import UiButton from '../../ui/UiButton.vue'
import CategoryBadge from '../categories/CategoryBadge.vue'
import { planTaskTarget } from './task-route'
import { findPlanTasks } from './task-search'
import { flattenTree } from './tree-projection'

const props = defineProps<{ plan: Plan }>()
const emit = defineEmits<{ reveal: [taskId: string] }>()
const route = useRoute(), router = useRouter()
const input = ref<HTMLInputElement | null>(null)
const unfinished = computed(() => route.query.unfinished === '1')
const query = computed({
  get: () => typeof route.query.find === 'string' ? route.query.find : '',
  set: (value: string) => { void filter(value, unfinished.value) },
})
const filtered = computed(() => Boolean(query.value.trim() || unfinished.value))
const page = computed(() => typeof route.query.treePage === 'string' && /^[1-9]\d{0,5}$/.test(route.query.treePage) ? Number(route.query.treePage) : 1)
const all = computed(() => flattenTree(props.plan, new Set()))
const result = computed(() => findPlanTasks(all.value, query.value, unfinished.value, page.value * 30))
const defaultCategory = computed(() => effectivePlanCategory(current.value, props.plan))
function filter(find: string, open: boolean, count = 1, hash = '') {
  return router.replace({ name: 'plan', params: { id: props.plan.id }, hash,
    query: { ...route.query, find: find || undefined, unfinished: open ? '1' : undefined, treePage: count > 1 ? String(count) : undefined } })
}
async function clear() {
  await filter('', false)
  input.value?.focus()
}
async function more() {
  const first = result.value.items.length
  await filter(query.value, unfinished.value, page.value + 1)
  await nextTick()
  const added = result.value.items[first]
  if (added) document.getElementById('plan-row-task-' + added.node.id)?.focus()
}
function locate(id: string) {
  emit('reveal', id)
  void filter('', false, 1, '#plan-row-task-' + id)
}
function record(id: string) {
  openRecord({ planId: props.plan.id, taskId: id }, () => document.getElementById('plan-search-record-' + id) || input.value)
}
</script>
<template>
  <div class="plan-search-controls">
    <label class="field"><span class="sr-only">{{ t('plans.taskSearch') }}</span><input id="plan-task-search" ref="input" v-model="query" type="search" class="input" :placeholder="t('plans.taskSearchHint')" /></label>
    <label class="check-field small"><input type="checkbox" :checked="unfinished" @change="filter(query, ($event.target as HTMLInputElement).checked)" />{{ t('plans.unfinishedOnly') }}</label>
  </div>
  <template v-if="filtered">
    <div class="plan-search-summary"><p class="small muted" role="status">{{ result.total ? t('plans.searchCount', { count: result.total }) : t('plans.searchEmpty') }}</p>
      <UiButton variant="ghost" @click="clear">{{ t('plans.clearSearch') }}</UiButton></div>
    <ul v-if="result.items.length" class="plan-search-results">
      <li v-for="({ node, path, categoryId }, index) in result.items" :key="node.id" class="list-row task-search-result">
        <div class="grow">
          <p class="row-title"><CategoryBadge :category-id="categoryId || defaultCategory" />
            <RouterLink :id="'plan-row-task-' + node.id" class="search-task-title" :to="planTaskTarget(router, route, node.id)" :aria-describedby="'plan-search-context-' + index">{{ node.title }}</RouterLink>
            <span v-if="node.completedAt" class="badge success">{{ t('plans.completed') }}</span></p>
          <div :id="'plan-search-context-' + index" class="small muted search-context"><p v-if="path">{{ path }}</p><p v-if="node.description">{{ node.description }}</p></div>
          <button type="button" class="text-link small locate-task" :aria-label="t('plans.showInTree') + ': ' + node.title" :aria-describedby="'plan-search-context-' + index" @click="locate(node.id)">{{ t('plans.showInTree') }}</button>
        </div>
        <UiButton v-if="!plan.archivedAt" :id="'plan-search-record-' + node.id" variant="ghost" icon :aria-label="t('plans.recordProgress') + ': ' + node.title" :aria-describedby="'plan-search-context-' + index" :title="t('plans.recordProgress')" @click="record(node.id)"><Icon name="log" :size="18" /></UiButton>
      </li>
    </ul>
    <div v-if="result.total > result.items.length" class="plan-search-more"><UiButton @click="more">{{ t('plans.moreMatches') }}</UiButton></div>
  </template>
  <slot v-else />
</template>
<style scoped>
.plan-search-controls, .plan-search-summary { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem 1rem; padding: .5rem 1rem; }
.plan-search-controls .field { flex: 1 1 12rem; min-width: 0; }
.plan-search-summary { justify-content: space-between; }
.plan-search-results { list-style: none; margin: 0; padding: 0; }
.task-search-result .grow { min-width: 0; }
.task-search-result .row-title, .search-context { overflow-wrap: anywhere; }
.search-context p { margin: .2rem 0; }
.search-task-title { color: var(--ink); text-underline-offset: .15em; }
.locate-task { padding: .2rem 0; background: none; border: 0; cursor: pointer; }
.plan-search-more { padding: .75rem 1rem; }
</style>
