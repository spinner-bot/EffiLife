<script setup lang="ts">
import { ref, watch } from 'vue'
import { newItemCategory } from '../../domain/category-default'
import { current, dispatch } from '../../application/runtime'
import { t, errorMessage } from '../../i18n'
import PageHeader from '../../ui/PageHeader.vue'
import UiButton from '../../ui/UiButton.vue'
import Icon from '../../ui/Icon.vue'
import CategoryEditor from './CategoryEditor.vue'
import CategoryIdentity from './CategoryIdentity.vue'
import CategorySelect from './CategorySelect.vue'
const editing = ref<string>(), open = ref(false)
const selected = ref(''), saving = ref(false), error = ref('')
watch(() => newItemCategory(current.value), value => { selected.value = value }, { immediate: true })
async function setDefault(id: string) {
  selected.value = id
  saving.value = true
  error.value = ''
  try { await dispatch({ type: 'savePreferences', preferences: { defaultCategoryId: id } }) }
  catch (failure) { selected.value = newItemCategory(current.value); error.value = errorMessage(failure) }
  finally { saving.value = false }
}
function edit(id?: string) { editing.value = id; open.value = true }
</script>
<template>
  <PageHeader :title="t('settings.categories')" :subtitle="t('more.categoriesHelp')" back="/more"><UiButton variant="primary" @click="edit()"><Icon name="plus" :size="18" />{{ t('settings.addCategory') }}</UiButton></PageHeader>
  <section class="panel">
    <div class="panel-body default-category">
      <label class="field"><span>{{ t('category.newDefault') }}</span>
        <CategorySelect :model-value="selected" :aria-label="t('category.newDefault')" :disabled="saving" @update:model-value="setDefault" />
      </label>
      <p class="small muted">{{ t('category.newDefaultHelp') }}</p>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    </div>
    <div v-for="category in current.categories" :key="category.id" class="list-row category-manage-row">
      <span class="grow category-manage-body">
        <span class="cluster category-manage-heading"><CategoryIdentity :category-id="category.id" /><span class="badge">{{ t('category.difficultyLabel') }} {{ category.difficulty }}</span></span>
        <p class="row-detail category-manage-description" :class="{ muted: !category.description }">{{ category.description || t('category.descriptionEmpty') }}</p>
      </span>
      <UiButton variant="ghost" :aria-label="t('common.edit') + ': ' + (category.name || t(category.labelKey!))" @click="edit(category.id)"><Icon name="edit" :size="18" /></UiButton>
    </div>
  </section>
  <CategoryEditor :open="open" :category-id="editing" @close="open = false" />
</template>
<style scoped>
.default-category { display: grid; gap: .4rem; border-bottom: 1px solid var(--line); }
.default-category .field { max-width: 24rem; }
.default-category p { margin: 0; }
.category-manage-body { display: grid; gap: .35rem; min-width: 0; }.category-manage-heading { gap: .75rem; flex-wrap: wrap; }.category-manage-description { margin: 0; overflow-wrap: anywhere; }
</style>
