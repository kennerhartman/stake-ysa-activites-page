import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../services/supabase'

import Home from '../views/AppHome.vue'
import Login from '../views/UserLogin.vue'
import Signup from '../views/UserSignup.vue'
import Dashboard from '../views/UserDashboard.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: Home
    },
    {
      path: '/dashboard',
      name: 'Dashboard',
      component: Dashboard,
      meta: {
        requiresAuth: true
      }
    },
    {
      path: '/login',
      name: 'Login',
      component: Login
    },
    {
      path: '/signup',
      name: 'Signup',
      component: Signup
    }
  ],
})

router.beforeEach(async (to, from, next) => {
  const pageRequiresAuth = to.matched.some(record => record.meta.requiresAuth)

  const { data: { session } } = await supabase.auth.getSession();

  if (session && (to.path === '/login' || to.path === '/signup')) {
    return next('/dashboard');
  }

  if (!pageRequiresAuth) {
    return next();
  }

  if (!session) {
    return next('/login');
  } else {


    return next();
  }
});

export default router
