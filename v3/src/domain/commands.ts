import type { CheckInGoal, Instant, NodeKind, Preferences, Todo, TodoStatus, TodoRecurrence, TimePlan, TimeRule } from './models'
import type { PackageCandidate } from '../extensions/manifest'
import type { Capability } from '../extensions/capabilities'

export type CoreCommand =
  | ({ type: 'setCheckInGoal' } & CheckInGoal)
  | { type: 'removeCheckInGoal'; kind: CheckInGoal['kind']; targetId: string }
  | { type: 'createPlan'; title: string; description?: string; categoryId?: string }
  | { type: 'updatePlan'; planId: string; title: string; description: string }
  | { type: 'archivePlan'; planId: string; archived: boolean }
  | { type: 'addNode'; planId: string; parentId: string | null; kind: NodeKind; title: string; description?: string; estimatedMinutes?: number; categoryId?: string }
  | { type: 'updateNode'; planId: string; nodeId: string; title: string; description: string; estimatedMinutes: number; categoryId?: string | null }
  | { type: 'moveNode'; planId: string; nodeId: string; parentId: string | null; beforeId?: string | null }
  | { type: 'deleteNode'; planId: string; nodeId: string }
  | { type: 'setTaskCompletion'; planId: string; taskId: string; completed: boolean }
  | { type: 'assignCategory'; planId: string; nodeId: string | null; categoryId: string; overwrite: boolean }
  | { type: 'recordAction'; title?: string; content: string; occurredAt?: Instant; planId?: string; taskId?: string; todoId?: string; completeTodo?: boolean; startAt?: Instant; endAt?: Instant; categoryId?: string; completeTask?: boolean; expectedMinutes?: number; timing?: 'actual' | 'confirmed-reference' }
  | { type: 'updateRecord'; recordId: string; title: string; note: string; categoryId: string; startAt: Instant; endAt: Instant; expectedMinutes?: number }
  | { type: 'deleteRecord'; recordId: string }
  | { type: 'updateLog'; planId: string; logId: string; content: string }
  | { type: 'deleteLog'; planId: string; logId: string }
  | { type: 'saveTodo'; todoId?: string; title: string; description?: string; categoryId?: string; deadline?: Instant | null; deadlineKey?: import('./todo-deadline').TodoDeadlineKey; priorityRank?: number; urgent?: boolean; important?: boolean; estimatedMinutes?: number; tags?: string[]; pinned?: boolean; sortOrder?: number; subtasks?: Array<{ id: string; title: string; completed: boolean }>; recurrence?: TodoRecurrence | null; deadlineWarningDays?: number }
  | { type: 'rescheduleTodo'; key: import('./todo-deadline').TodoDeadlineKey; at: Instant; timeZone: string; moveSeries: boolean }
  | { type: 'scheduleReminder'; reminder: import('./inbox').ReminderKey; at: string }
  | { type: 'snoozeReminder'; reminder: import('./inbox').ReminderKey; minutes: number }
  | { type: 'resumeReminder'; reminder: import('./inbox').ReminderKey }
  | { type: 'readReminders'; reminders: import('./inbox').ReminderKey[] }
  | { type: 'setTodoPinned'; todoId: string; pinned: boolean }
  | { type: 'setTodoSubtask'; todoId: string; subtaskId: string; completed: boolean }
  | { type: 'setTodoStatus'; todoId: string; status: TodoStatus; occurredAt?: Instant; expectedDeadline?: Instant }
  | { type: 'deleteTodo'; todoId: string }
  | { type: 'savePreferences'; preferences: Partial<Preferences> }
  | { type: 'saveCategory'; categoryId?: string; name?: string; description?: string; color: string; difficulty: number; icon?: string }
  | { type: 'saveTimePlan'; timePlanId?: string; name: string; copyNameBase?: string; mode: TimePlan['mode']; items: TimePlan['items']; backgroundCategoryId?: string; useForDate?: string; makeDefault?: boolean }
  | { type: 'deleteTimePlan'; timePlanId: string; replacementId?: string }
  | { type: 'setDateTimePlan'; date: string; timePlanId: string | null }
  | { type: 'saveTimeRule'; ruleId?: string; kind: TimeRule['kind']; value: string; timePlanId: string }
  | { type: 'reorderTimeRules'; ruleIds: string[] }
  | { type: 'deleteTimeRule'; ruleId: string }
  | { type: 'installPackage'; candidate: PackageCandidate; updateId?: number; grants?: Capability[] }
  | { type: 'setPackageGrants'; kind: 'theme' | 'resource' | 'function'; packageId: number; grants: Capability[] }
  | { type: 'setPackageStatus'; kind: 'theme' | 'resource' | 'function'; packageId: number; enabled: boolean }
  | { type: 'removePackage'; kind: 'theme' | 'resource' | 'function'; packageId: number }
  | { type: 'packageRuntimeFailure'; kind: 'theme' | 'function'; packageId: number; checksum: string; detail: string }
  | { type: 'recoverAppearance' }

export type WorkspaceCommand = CoreCommand | {
  type: 'extensionCommand'
  kind: 'theme' | 'function'
  packageId: number
  checksum: string
  scope: 'app.data.write' | 'app.settings.write' | 'app.theme'
  command: CoreCommand
}

export interface CommandEnvelope {
  operationId: string
  command: WorkspaceCommand
}

export type TodoEdit = Partial<Pick<Todo, 'description' | 'deadline' | 'priorityRank' | 'urgent' | 'important' | 'estimatedMinutes' | 'tags'>>

