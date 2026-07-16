import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../services/supabase'

import Home from '@/views/HomeView.vue'
import Login from '@/views/auth/LoginView.vue'
import Signup from '@/views/auth/SignupView.vue'
import Dashboard from '@/views/dashboard/DashboardView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: Home,
    },
    {
      path: '/login',
      name: 'Login',
      component: Login,
    },
    {
      path: '/signup',
      name: 'Signup',
      component: Signup,
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: Dashboard,
      meta: {
        requiresAuth: true,
      },
    },
    {
      path: '/join/:code',
      name: 'join-group',
      component: () => import('@/views/group/JoinGroupView.vue'),
      meta: {
        requiresAuth: true,
      },
    },
  ],
})

router.beforeEach(async (to, from, next) => {
  const pageRequiresAuth = to.matched.some((record) => record.meta.requiresAuth)

  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (session && (to.path === '/login' || to.path === '/signup')) {
    return next('/dashboard')
  }

  if (!pageRequiresAuth) {
    return next()
  }

  if (!session) {
    return next('/login')
  } else {
    if (from.path === '/dashboard') {
      return next('/dashboard')
    }

    return next()
  }
})

export default router
