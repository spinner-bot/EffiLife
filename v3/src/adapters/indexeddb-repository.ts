import type { Workspace } from '../domain/models'
import type { WorkspaceRepository } from '../application/ports'
import { assertWorkspace } from '../domain/validation'
import { DomainError } from '../domain/errors'
import { checkedCheckpoint, prepareReplacement, type WorkspaceReplacement } from '../application/workspace-replacement'

const STORE = 'snapshots'
const PRIMARY = 'workspace'
const BACKUP = 'backup'
const BEFORE_IMPORT = 'before-import'

export class IndexedDBRepository implements WorkspaceRepository {
  private connection?: IDBDatabase
  private opening?: Promise<IDBDatabase>
  constructor(
    private readonly initial: Workspace,
    private readonly name = 'effilife-v3',
    private readonly factory: IDBFactory | undefined = globalThis.indexedDB,
  ) {}

  private open(): Promise<IDBDatabase> {
    if (this.connection) return Promise.resolve(this.connection)
    if (this.opening) return this.opening
    this.opening = new Promise((resolve, reject) => {
      if (!this.factory) { reject(new DomainError('storage.unavailable')); return }
      let settled = false
      const timeout = setTimeout(() => {
        settled = true
        this.opening = undefined
        reject(new DomainError('storage.openTimeout'))
      }, 10000)
      let request: IDBOpenDBRequest
      try { request = this.factory.open(this.name, 1) } catch {
        clearTimeout(timeout); reject(new DomainError('storage.unavailable')); return
      }
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE)
      }
      request.onsuccess = () => {
        clearTimeout(timeout)
        if (settled) { request.result.close(); return }
        this.connection = request.result
        this.connection.onversionchange = () => this.close()
        resolve(this.connection)
      }
      request.onerror = () => { clearTimeout(timeout); reject(new DomainError('storage.openFailed')) }
      request.onblocked = () => { /* The bounded timeout gives the UI a recoverable failure. */ }
    })
    this.opening.catch(() => { this.opening = undefined })
    return this.opening
  }

  private async readKey(key: string): Promise<unknown> {
    const database = await this.open()
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE, 'readonly')
      let value: unknown
      transaction.objectStore(STORE).get(key).onsuccess = event => {
        value = (event.target as IDBRequest).result
      }
      transaction.oncomplete = () => resolve(value)
      transaction.onerror = () => reject(new DomainError('storage.readFailed'))
      transaction.onabort = () => reject(new DomainError('storage.readFailed'))
    })
  }

  async read(): Promise<Workspace> {
    const stored = await this.readKey(PRIMARY)
    const value = stored === undefined ? this.initial : stored
    assertWorkspace(value)
    return structuredClone(value)
  }

  async readBackup(): Promise<Workspace | null> {
    const value = await this.readKey(BACKUP)
    if (!value) return null
    assertWorkspace(value)
    return structuredClone(value)
  }

  async hasImportCheckpoint(): Promise<boolean> {
    const database = await this.open()
    return new Promise((resolve, reject) => {
      const tx = database.transaction(STORE, 'readonly')
      const count = tx.objectStore(STORE).count(BEFORE_IMPORT)
      tx.oncomplete = () => resolve(count.result > 0)
      tx.onabort = tx.onerror = () => reject(new DomainError('storage.readFailed'))
    })
  }

  async readImportCheckpoint() {
    const value = await this.readKey(BEFORE_IMPORT)
    return value === undefined ? null : checkedCheckpoint(value)
  }

  async transact<T>(reducer: (current: Workspace) => { workspace: Workspace; result: T }): Promise<T> {
    const database = await this.open()
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE, 'readwrite')
      const store = transaction.objectStore(STORE)
      let result: T
      let failure: unknown
      store.get(PRIMARY).onsuccess = event => {
        try {
          const stored = (event.target as IDBRequest).result
          const current = stored === undefined ? structuredClone(this.initial) : stored
          assertWorkspace(current)
          const outcome = reducer(current)
          assertWorkspace(outcome.workspace)
          result = outcome.result
          if (outcome.workspace !== current) {
            store.put(structuredClone(current), BACKUP)
            store.put(structuredClone(outcome.workspace), PRIMARY)
          }
        } catch (error) { failure = error; transaction.abort() }
      }
      transaction.oncomplete = () => resolve(result!)
      transaction.onerror = () => reject(failure || new DomainError('storage.writeFailed'))
      transaction.onabort = () => reject(failure || new DomainError('storage.writeFailed'))
    })
  }

  async applyReplacement(change: WorkspaceReplacement): Promise<Workspace> {
    const database = await this.open()
    return new Promise<Workspace>((resolve, reject) => {
      const transaction = database.transaction(STORE, 'readwrite')
      const store = transaction.objectStore(STORE)
      const primary = store.get(PRIMARY)
      const backup = store.get(BACKUP)
      const copy = change.kind === 'before-import' ? store.get(BEFORE_IMPORT) : undefined
      const last = copy ?? backup
      let committed: Workspace
      let failure: unknown
      last.onsuccess = () => {
        try {
          const current = primary.result === undefined ? this.initial : primary.result
          const result = prepareReplacement(change, current, backup.result, copy?.result)
          if (result.previous) store.put(result.previous, BACKUP)
          if (result.beforeImport) store.put(result.beforeImport, BEFORE_IMPORT)
          store.put(result.workspace, PRIMARY)
          committed = result.workspace
        } catch (error) { failure = error; transaction.abort() }
      }
      transaction.oncomplete = () => resolve(committed)
      transaction.onerror = () => reject(failure || new DomainError('storage.writeFailed'))
      transaction.onabort = () => reject(failure || new DomainError('storage.writeFailed'))
    })
  }

  close() {
    this.connection?.close()
    this.connection = undefined
    this.opening = undefined
  }
}

