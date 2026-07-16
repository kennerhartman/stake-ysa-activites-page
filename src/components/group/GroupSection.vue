<template>
  <section class="group-section">
    <div class="section-heading">
      <h2>{{ props.title }}</h2>
      <span class="section-count">{{ props.groups.length }}</span>
    </div>

    <p v-if="isLoading" class="status-card">Loading your groups...</p>
    <p v-else-if="props.groups.length === 0" class="status-card">
      You are not a member of any groups yet.
    </p>

    <div class="card-grid">
      <GroupCard
        v-for="group in props.groups"
        :key="group.id"
        :group="group"
        :is-owner="props.isOwner"
        :is-active="activeMenu === group.id"
        @toggle-menu="toggleMenu"
      >
        <template #menu-actions="{ group: childGroup }">
          <slot name="menu-actions" :group="childGroup"></slot>
        </template>
      </GroupCard>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { ref, onMounted, onUnmounted } from 'vue';

  import type { Group } from '@/services/group';

  import GroupCard from '@/components/group/GroupCard.vue';

  const props = defineProps<{
    title: string
    groups: Group[]
    isLoading: boolean
    isOwner: boolean
  }>();

  const activeMenu = ref<string | null>(null);

  function toggleMenu(id: string) {
    activeMenu.value = activeMenu.value === id ? null : id;
  }

  function closeMenu() {
    activeMenu.value = null;
  }

  onMounted(() => {
    window.addEventListener('click', closeMenu);
  });

  onUnmounted(() => {
    window.removeEventListener('click', closeMenu);
  });
</script>

<style scoped>
.group-section {
  width: 100%;
  box-sizing: border-box;
  padding: 24px;
  border-radius: 24px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.9), rgba(248, 250, 252, 0.96));
  border: 1px solid rgba(15, 23, 42, 0.08);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.06);
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
}

.section-heading h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #111827;
}

.section-count {
  min-width: 2.25rem;
  height: 2.25rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: #e5e7eb;
  color: #111827;
  font-weight: 700;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 16px;
}

@media (max-width: 640px) {
  .group-section {
    padding: 20px 16px;
    border-radius: 20px;
  }

  .section-heading {
    align-items: flex-start;
  }

  .card-grid {
    grid-template-columns: 1fr;
  }
}
</style>
