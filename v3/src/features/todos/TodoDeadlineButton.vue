<script setup lang="ts">
import { t } from '../../i18n'
import UiButton from '../../ui/UiButton.vue'
import Icon from '../../ui/Icon.vue'
defineProps<{ todoId: string; title: string }>()
</script>
<template>
  <UiButton :id="'change-deadline-' + todoId" class="deadline-button" variant="ghost" :aria-label="t('todos.reschedule') + ' · ' + title" :title="t('todos.reschedule')">
    <Icon name="calendar" :size="16" /><span>{{ t('todos.rescheduleShort') }}</span>
  </UiButton>
</template>
<style scoped>
.deadline-button { flex: none; }
@media (max-width: 520px) {
  .deadline-button { min-width: 44px; padding-inline: .35rem; font-size: .8rem; }
  .deadline-button > svg { display: none; }
}
</style>
