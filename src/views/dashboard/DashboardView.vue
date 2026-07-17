<template>
  <div class="dashboard-page">
    <header class="dashboard-hero">
      <div>
        <p class="eyebrow">Stake YSA Activities</p>
        <h1>Dashboard</h1>
        <p class="hero-copy">
          Track the groups you own and the ones you participate in from one place.
        </p>
      </div>

      <div class="btn-container">
        <button @click="toggleModal('create')" class="btn btn-secondary">+ Create Group</button>
        <button @click="toggleModal('join')" class="btn btn-secondary">Join Group</button>
      </div>
    </header>

    <GroupFormModal v-model="modals.create">
      <GroupForm mode="create" @submit="handleGroupCreation" @close="toggleModal('create')" />
    </GroupFormModal>

    <GroupFormModal v-model="modals.join">
      <GroupForm mode="join" @submit="handleGroupJoin" @close="toggleModal('join')" />
    </GroupFormModal>

    <main class="groups-layout">
      <GroupSection
        title="My Groups"
        :groups="ownedGroups"
        :is-loading="isLoading"
        :is-owner="true"
      >
        <template #menu-actions="{ group }">
          <button class="menu-action-btn" @click="handleEditGroup()">Edit</button>
          <button class="menu-action-btn text-danger" @click="handleDeleteGroup(group.id)">Delete</button>
        </template>
      </GroupSection>

      <GroupSection
        title="Joined Groups"
        :groups="memberGroups"
        :is-loading="isLoading"
        :is-owner="false"
      >
        <template #menu-actions="{ group }">
          <button @click="handleLeaveGroup(group.id)" class="menu-action-btn text-danger">Leave Group</button>
        </template>
      </GroupSection>
    </main>
  </div>
</template>

<script setup lang="ts">
  import { ref, onMounted, reactive } from 'vue';

  import { supabase } from '@/services/supabase';
  import { groupService } from '@/services/group';
  import type { Group } from '@/services/group';

  import GroupSection from '@/components/group/GroupSection.vue';

  import GroupFormModal from '@/components/group/GroupFormModal.vue';

  import GroupForm from '@/components/group/GroupForm.vue';

  const modals = reactive({
    create: false,
    join: false,
  });

  const ownedGroups = ref<Group[]>([]);
  const memberGroups = ref<Group[]>([]);
  const isLoading = ref(true);

  async function handleGroupCreation(groupName: string) {
    if (!groupName) {
      alert('Please fill in all fields'); // TODO: REMOVE AND USE AN INLINE INDICATOR
      return;
    }

    groupService
      .createGroup(groupName)
      .then(() => {
        fetchGroups();
        toggleModal('create');
      })
      .catch((error) => {
        console.error('Error creating group: ', error);
      });
  }

  async function handleGroupJoin(inviteCode: string) {
    if (!inviteCode) {
      alert('Please enter an invite code'); // TODO: REMOVE AND USE AN INLINE INDICATOR
      return;
    }

    try {
      await groupService.joinGroup(inviteCode.trim());

      fetchGroups();
      toggleModal('join');
    } catch (err) {
      console.error('Join failed', err);
      alert('Unable to join group. Check the code and try again.'); // TODO: REMOVE AND USE A TOAST NOTIFICATION
    }
  }

  function handleEditGroup() {
    // TODO: Implement edit functionality, possibly opening a modal with the group's current details for editing.
  }

  async function handleDeleteGroup(groupId: string) {
    if (confirm('Are you sure you want to delete this group? This action cannot be undone.')) {
      await groupService.deleteGroup(groupId);

      await fetchGroups();
    }
  }

  async function handleLeaveGroup(groupId: string) {
    if (confirm('Are you sure you want to leave this group?')) {
      await groupService.leaveGroup(groupId);

      await fetchGroups();
    }
  }

  onMounted(async () => {
    await fetchGroups();

    const channel = supabase.channel('group-changes');

    channel
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'groups' }, () => {
        fetchGroups();
      })
      .subscribe();
  });

  async function fetchGroups() {
    isLoading.value = true;

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user) {
        return;
      }

      const allGroups = await groupService.getGroups();

      ownedGroups.value = allGroups.filter((group: Group) => group.owner_id === session.user.id);
      memberGroups.value = allGroups.filter((group: Group) => group.owner_id !== session.user.id);
    } catch (error) {
      console.error(error);
    } finally {
      isLoading.value = false;
    }
  }

  function toggleModal(key: keyof typeof modals) {
    modals[key] = !modals[key];
  }
</script>

<style scoped>
.dashboard-page {
  width: 100%;
  box-sizing: border-box;
  padding: 32px 24px 48px;
  max-width: 1120px;
  margin: 0 auto;
}

.dashboard-hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 24px;
  margin-bottom: 32px;
}

.eyebrow {
  margin: 0 0 10px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 12px;
  color: #6b7280;
}

.dashboard-hero h1 {
  margin: 0;
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.05;
  color: #111827;
}

.hero-copy {
  margin: 12px 0 0;
  max-width: 52ch;
  color: #4b5563;
}

.btn-container {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-left: auto;
  justify-content: flex-end;
}

.btn {
  padding: 12px 18px;
  border-radius: 999px;
  border: 1px solid transparent;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;
}

.btn:hover {
  transform: translateY(-1px);
}

.btn-secondary {
  background: #111827;
  color: #fff;
  box-shadow: 0 10px 24px rgba(17, 24, 39, 0.15);
}

.groups-layout {
  display: grid;
  gap: 28px;
  width: 100%;
}

.text-danger {
  color: #ef4444;
}

@media (max-width: 640px) {
  .dashboard-page {
    padding: 24px 16px;
  }

  .dashboard-hero {
    flex-direction: column;
    align-items: stretch;
    gap: 24px;
  }

  .btn-container {
    width: 100%;
    margin-left: 0;
    justify-content: stretch;
  }

  .btn {
    width: 100%;
  }

  .groups-layout {
    gap: 20px;
  }
}
</style>
