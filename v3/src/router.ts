import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './features/overview/HomeView.vue'

export const navigation = [
  { path: '/', key: 'nav.home', icon: 'overview' },
  { path: '/plans', key: 'nav.plans', icon: 'plans' },
  { path: '/time', key: 'nav.time', icon: 'time' },
  { path: '/todos', key: 'nav.todos', icon: 'todos' },
  { path: '/more', key: 'nav.more', icon: 'more' },
]
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'nav.home' } },
    { path: '/monthly', name: 'monthly', component: () => import('./features/reports/MonthlyView.vue'), meta: { title: 'monthly.title' } },
    { path: '/weekly', name: 'weekly', component: () => import('./features/reports/WeeklyView.vue'), meta: { title: 'weekly.title' } },
    { path: '/check-ins', name: 'checkins', component: () => import('./features/check-ins/CheckInsView.vue'), meta: { title: 'checkins.title' } },
    { path: '/inbox', name: 'inbox', component: () => import('./features/inbox/InboxView.vue'), meta: { title: 'inbox.title' } },
    { path: '/history', name: 'history', component: () => import('./features/history/HistoryView.vue'), meta: { title: 'history.title' } },
    { path: '/plans', name: 'plans', component: () => import('./features/plans/PlansView.vue'), meta: { title: 'nav.plans' } },
    { path: '/plans/:id', name: 'plan', component: () => import('./features/plans/PlanDetailView.vue'), meta: { title: 'nav.plans' } },
    { path: '/plans/:id/tasks/:taskId', name: 'plan-task', component: () => import('./features/plans/PlanTaskView.vue'), meta: { title: 'plans.taskReview' } },
    { path: '/time', name: 'time', component: () => import('./features/time/TimeView.vue'), meta: { title: 'nav.time' } },
    { path: '/time/records/:id', name: 'record', component: () => import('./features/time/RecordDetailView.vue'), meta: { title: 'time.records' } },
    { path: '/todos', name: 'todos', component: () => import('./features/todos/TodosView.vue'), meta: { title: 'nav.todos' } },
    { path: '/todos/due', name: 'todo-agenda', component: () => import('./features/todos/TodoAgendaView.vue'), meta: { title: 'todos.dueAgenda' } },
    { path: '/todos/:id/time', name: 'todo-time', component: () => import('./features/todos/TodoTimeView.vue'), meta: { title: 'todos.timeTitle' } },
    { path: '/more', component: () => import('./features/settings/MoreView.vue'), meta: { title: 'nav.more' } },
    { path: '/more/categories', component: () => import('./features/categories/CategoriesView.vue'), meta: { title: 'settings.categories' } },
    { path: '/more/time-plans', component: () => import('./features/time/TimePlansView.vue'), meta: { title: 'planning.manage' } },
    { path: '/more/rules', component: () => import('./features/time/TimeRulesView.vue'), meta: { title: 'planning.rules' } },
    { path: '/more/appearance', component: () => import('./features/settings/AppearanceView.vue'), meta: { title: 'more.appearance' } },
    { path: '/more/settings', name: 'settings', component: () => import('./features/settings/SettingsView.vue'), meta: { title: 'settings.title' } },
    { path: '/settings', redirect: '/more/settings' },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, saved) {
    // Each activity list restores focus after its rows have mounted.
    if (to.name === 'checkins' && (to.hash.startsWith('#checkin-goal-') || to.hash.startsWith('#checkin-day-'))) return false
    if (to.name === 'history' && to.hash.startsWith('#history-')) return false
    if ((to.name === 'monthly' || to.name === 'weekly') && (to.hash.startsWith('#category-record-') || to.hash.startsWith('#plan-evidence-'))) return false
    if (to.name === 'monthly' && to.hash.startsWith('#month-day-')) return false
    if (to.name === 'time' && to.hash.startsWith('#daily-')) return false
    if (to.name === 'todo-time' && to.hash.startsWith('#todo-time-')) return false
    if (to.name === 'todo-agenda' && to.hash.startsWith('#due-todo-')) return false
    if (to.name === 'todos' && to.hash.startsWith('#todo-total-')) return false
    if (to.name === 'plan' && (to.hash.startsWith('#plan-row-') || (to.query.from === 'plan-report' && typeof to.query.log === 'string'))) return false
    if (to.name === 'plan-task' && to.hash.startsWith('#task-record-')) return false
    return saved || (to.path === from.path ? {} : { top: 0 })
  },
})

