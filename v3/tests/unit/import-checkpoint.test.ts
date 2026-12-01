import { afterEach, describe, expect, it, vi } from 'vitest'
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { IndexedDBRepository } from '../../src/adapters/indexeddb-repository'
import { MemoryRepository } from '../../src/adapters/memory-repository'
import { WorkspaceService } from '../../src/application/workspace-service'
import { emptyWorkspace } from '../../src/domain/initial'

const at = '2026-12-02T03:00:00.000Z'
const fresh = () => emptyWorkspace('3.2.6', at, 'Asia/Shanghai')
function fixture(memory = false) {
  const factory = new IDBFactory()
  const repository = memory ? new MemoryRepository(fresh()) : new IndexedDBRepository(fresh(), 'checkpoint', factory)
  const service = new WorkspaceService(repository)
  const add = (title: string) => service.dispatch({ operationId: crypto.randomUUID(), command: { type: 'saveTodo', title } })
  const review = async () => ({ id: (await repository.readImportCheckpoint())!.id, currentRevision: (await service.read()).revision })
  return { factory, repository, service, add, review }
}
afterEach(() => vi.restoreAllMocks())
describe.each([false, true])('pre-import recovery (memory = %s)', memory => {
  it('survives edits and rolling restore, rotates only on import, and can undo the restore', async () => {
    const { service, repository, add, review } = fixture(memory)
    expect(await repository.hasImportCheckpoint()).toBe(false)
    const local = '领取收据'
    await add(local)
    const original = await service.read()
    await service.replace(fresh())
    const copy = await repository.readImportCheckpoint()
    expect(copy?.workspace).toEqual(original)
    await add('Walk')
    await add('Lunch')
    await service.restoreBackup()
    expect(await repository.readImportCheckpoint()).toEqual(copy)
    expect((await service.read()).todos.map(t => t.title)).toEqual(['Walk'])
    await service.restoreBeforeImport(await review())
    expect((await service.read()).todos.map(t => t.title)).toEqual([local])
    await service.restoreBackup()
    expect((await service.read()).todos.map(t => t.title)).toEqual(['Walk'])
    await service.replace(fresh())
    const newer = await repository.readImportCheckpoint()
    expect(newer?.id).not.toBe(copy?.id)
    expect(newer?.workspace.todos.map(t => t.title)).toEqual(['Walk'])
  })
  it('rejects stale reviews for both a changed current workspace and a different copy', async () => {
    const { service, repository, add, review } = fixture(memory)
    await service.replace(fresh())
    const old = await review()
    expect((await repository.readImportCheckpoint())?.workspace.todos).toHaveLength(0)
    await add('Later')
    await expect(service.restoreBeforeImport(old)).rejects.toThrow('storage.checkpointChanged')
    await service.replace(fresh())
    const current = await service.read()
    await expect(service.restoreBeforeImport({ currentRevision: current.revision, id: old.id })).rejects.toThrow('storage.checkpointChanged')
    expect(await service.read()).toEqual(current)
  })
})

it('opens a database from before this feature without inventing a pre-import copy', async () => {
  const { service, repository, factory, add } = fixture()
  await add('Old database')
  await add('Last edit')
  repository.close()
  const reopened = new IndexedDBRepository(fresh(), 'checkpoint', factory)
  const app = new WorkspaceService(reopened)
  expect(await reopened.hasImportCheckpoint()).toBe(false)
  expect(await reopened.readImportCheckpoint()).toBeNull()
  expect((await app.restoreBackup()).todos.map(t => t.title)).toEqual(['Old database'])
  expect(await reopened.hasImportCheckpoint()).toBe(false)
  await app.replace(fresh())
  expect((await reopened.readImportCheckpoint())?.workspace.todos.map(t => t.title)).toEqual(['Old database'])
  reopened.close()
  service.dispose()
})

it('captures the actual predecessor of serialised concurrent imports from separate connections', async () => {
  const { service, repository, factory, add } = fixture()
  await add('Original')
  const otherRepo = new IndexedDBRepository(fresh(), 'checkpoint', factory)
  const other = new WorkspaceService(otherRepo)
  const one = fresh(), two = fresh()
  one.preferences.weekStartsOn = 4; two.preferences.weekStartsOn = 6
  const result = await Promise.all([service.replace(one), other.replace(two)])
  const [first, last] = result.sort((a,b) => a.revision - b.revision)
  expect(await other.read()).toEqual(last)
  expect((await repository.readImportCheckpoint())?.workspace).toEqual(first)
  other.dispose()
  service.dispose()
})

it('aborts all snapshot writes if an import cannot finish committing', async () => {
  const { service, repository, add } = fixture()
  await add('First')
  await service.replace(fresh())
  await add('Second')
  const original = await service.read(), backup = await repository.readBackup(), saved = await repository.readImportCheckpoint()
  const put = IDBObjectStore.prototype.put
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, value, key) {
    if (key === 'workspace') throw new DOMException('Disk full', 'QuotaExceededError')
    return put.call(this, value, key)
  })
  await expect(service.replace(fresh())).rejects.toThrow()
  expect(await service.read()).toEqual(original)
  expect(await repository.readBackup()).toEqual(backup)
  expect(await repository.readImportCheckpoint()).toEqual(saved)
})

it('recovers a corrupt primary without overwriting a valid pre-import copy', async () => {
  const { service, repository, factory, add, review } = fixture()
  await add('Retain this')
  await service.replace(fresh())
  const old = await review(), saved = await repository.readImportCheckpoint()
  async function corrupt(value: unknown) {
    await new Promise<void>((resolve, reject) => {
      const open = factory.open('checkpoint')
      open.onsuccess = () => {
        const tx = open.result.transaction('snapshots', 'readwrite')
        tx.objectStore('snapshots').put(value, 'workspace')
        tx.oncomplete = () => { open.result.close(); resolve() }
        tx.onerror = () => reject(tx.error)
      }
    })
  }
  await corrupt({ corrupt: true })
  await expect(service.restoreBeforeImport(old)).rejects.toThrow('storage.checkpointChanged')
  await service.replace(fresh())
  expect(await repository.readImportCheckpoint()).toEqual(saved)
  await corrupt(null)
  await expect(service.read()).rejects.toThrow('storage.unsupportedSchema')
  await expect(add('Cannot write over damaged data')).rejects.toThrow('storage.unsupportedSchema')
  expect(await repository.readImportCheckpoint()).toEqual(saved)
  const restored = await service.restoreBeforeImport({ id: old.id, currentRevision: null })
  expect(restored.todos.map(t => t.title)).toEqual(['Retain this'])
  expect(await repository.readImportCheckpoint()).toEqual(saved)
})
