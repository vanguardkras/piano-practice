import { createRouter, createWebHashHistory } from 'vue-router'
import NotesPracticeView from '@/views/NotesPracticeView.vue'
import CoordinationView from '@/views/CoordinationView.vue'
import ScalesView from '@/views/ScalesView.vue'

const router = createRouter({
  // Hash history works without any server configuration
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/read' },
    // `meta.label` makes a route appear as a tab, in this order
    { path: '/read', name: 'read', component: NotesPracticeView, props: { mode: 'read' }, meta: { label: 'Read notes' } },
    { path: '/find', name: 'find', component: NotesPracticeView, props: { mode: 'find' }, meta: { label: 'Find keys' } },
    { path: '/scales', name: 'scales', component: ScalesView, meta: { label: 'Scales' } },
    { path: '/hands', name: 'hands', component: CoordinationView, meta: { label: 'Both hands' } },
  ],
})

export default router
