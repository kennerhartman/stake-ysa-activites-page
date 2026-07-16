<template>
  <header class="app-header">
    <div class="header-content">
      <h1>
        <router-link to="/" class="nav-link">YSA Activities</router-link>
      </h1>

      <nav class="nav-links">
        <RouterLink v-if="!user" to="/login" class="nav-link">Login</RouterLink>
        <span v-if="user" class="user-welcome">Welcome, {{ user.user_metadata?.first_name }}</span>

        <button v-if="user" @click="logout" class="logout-button">Logout</button>
      </nav>
    </div>
  </header>

  <div class="page-wrapper">
    <RouterView />
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted } from "vue";
  import { useRouter, RouterLink, RouterView } from "vue-router";

  import { supabase } from "./services/supabase";

  import type { User } from "@supabase/supabase-js";

  const router = useRouter();

  function logout() {
    supabase.auth.signOut().then(() => {
      router.push('/');
    });
  }

  const user = ref<User | null>(null);

  onMounted(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    user.value = session?.user ?? null;

    supabase.auth.onAuthStateChange((_event, session) => {
      user.value = session?.user ?? null;
    });
  });
</script>

<style>
html,
body {
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
}

#app {
  font-family: 'Nunito', sans-serif;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

body {
  overflow-x: hidden;
}
</style>

<style scoped>
:global(html, body, #app) {
  margin: 0;
  width: 100%;
  min-height: 100%;
}

:global(*),
:global(*::before),
:global(*::after) {
  box-sizing: border-box;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header-content {
  width: 100%;
  max-width: none;
  margin: 0 auto;
  padding: 0 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-header h1 {
  color: white;
  margin: 0;
  font-size: 28px;
}

.nav-links {
  display: flex;
  gap: 30px;
  align-items: center;
}

.nav-link {
  color: white;
  text-decoration: none;
  font-weight: 600;
  font-size: inherit;
  transition: opacity 0.3s ease;
}

.nav-link:hover {
  opacity: 0.8;
}

.page-wrapper {
  padding: 32px;
}

.user-welcome {
  color: white;
  font-size: 14px;
  opacity: 0.9;
}
</style>
