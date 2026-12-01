import { expect, it } from 'vitest'
import { execute } from '../../src/domain/engine'
import { emptyWorkspace } from '../../src/domain/initial'
import { effectivePlanCategory } from '../../src/domain/plans'
import { assertWorkspace } from '../../src/domain/validation'
import type { WorkspaceCommand } from '../../src/domain/commands'
import { exportArchive, inspectArchive } from '../../src/adapters/archive'

it('uses the workspace default only for new items and preserves explicit or inherited categories', async () => {
  const at = '2026-12-02T09:00:00Z'
  let state = emptyWorkspace('3.2.6', at, 'Asia/Shanghai'), serial = 0
  function apply(command: WorkspaceCommand) {
    const result = execute(state, { command, operationId: 'op-' + ++serial }, { now: at, id: () => 'id-' + ++serial })
    assertWorkspace(result.workspace)
    state = result.workspace
    return result.result
  }
  const duration = { startAt: at, endAt: '2026-12-02T09:10:00Z' }
  state.plans.push({ id: 'legacy', title: 'Old theme', description: '', createdAt: at, updatedAt: at, nodes: [], logs: [] })
  apply({ type: 'savePreferences', preferences: { defaultCategoryId: 'study' } })
  const todo = apply({ type: 'saveTodo', title: 'Review' }).entityId!
  apply({ type: 'createPlan', title: 'Learn Spanish', description: '' })
  apply({ type: 'recordAction', title: 'Vocabulary', content: '', ...duration })
  expect([state.todos[0]?.categoryId, state.plans[1]?.categoryId, state.records[0]?.categoryId]).toEqual(['study', 'study', 'study'])
  expect(effectivePlanCategory(state, state.plans[0]!)).toBe('life')
  apply({ type: 'savePreferences', preferences: { defaultCategoryId: 'work' } })
  apply({ type: 'recordAction', todoId: todo, content: '', ...duration })
  apply({ type: 'recordAction', planId: 'legacy', content: 'Old plan', ...duration })
  apply({ type: 'recordAction', title: 'Walk', content: '', categoryId: 'exercise', ...duration })
  expect(state.records.map(record => record.categoryId)).toEqual(['study', 'study', 'life', 'exercise'])
  const backup = await exportArchive(state, '3.7.0')
  expect((await inspectArchive(backup.bytes, '3.7.0', 'UTC')).workspace.preferences.defaultCategoryId).toBe('work')
  expect(() => apply({ type: 'savePreferences', preferences: { defaultCategoryId: 'missing' } })).toThrow('validation.categoryMissing')
  const invalid = structuredClone(state)
  invalid.preferences.defaultCategoryId = 'missing'
  expect(() => assertWorkspace(invalid)).toThrow('storage.danglingReference')
})
