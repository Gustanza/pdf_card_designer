import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import DesignerView from '../views/DesignerView.vue'

const routes = [
    {
        path: '/',
        name: 'home',
        component: HomeView
    },
    {
        path: '/designer/:eventId/create',
        name: 'designer-create',
        component: DesignerView,
        props: true
    },
    {
        path: '/designer/:eventId/:tId/edit',
        name: 'designer-edit',
        component: DesignerView,
        props: true
    }
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
})

export default router
