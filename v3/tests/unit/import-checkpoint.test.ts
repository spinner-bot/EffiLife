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
  async function corrupt() {
    await new Promise<void>((resolve, reject) => {
      const open = factory.open('checkpoint')
      open.onsuccess = () => {
        const tx = open.result.transaction('snapshots', 'readwrite')
        tx.objectStore('snapshots').put({ corrupt: true }, 'workspace')
        tx.oncomplete = () => { open.result.close(); resolve() }
        tx.onerror = () => reject(tx.error)
      }
    })
  }
  await corrupt()
  await expect(service.restoreBeforeImport(old)).rejects.toThrow('storage.checkpointChanged')
  await service.replace(fresh())
  expect(await repository.readImportCheckpoint()).toEqual(saved)
  await corrupt()
  const restored = await service.restoreBeforeImport({ id: old.id, currentRevision: null })
  expect(restored.todos.map(t => t.title)).toEqual(['Retain this'])
  expect(await repository.readImportCheckpoint()).toEqual(saved)
})
