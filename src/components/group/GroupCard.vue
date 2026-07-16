<template>
  <article class="group-card">
    <div class="card-topline">
      <span class="card-badge" :class="{ 'member-badge': !isOwner }">
        {{ isOwner ? 'Owner' : 'Member' }}
      </span>

      <div class="menu-container">
        <button class="menu-trigger" @click.stop="$emit('toggle-menu', group.id)">⋮</button>
        <div v-if="isActive" class="menu-dropdown">
          <slot name="menu-actions" :group="group"></slot>
        </div>
      </div>
    </div>

    <div class="card-content">
      <div class="name-and-code">
        <h3>{{ group.name }}</h3>
        <span v-if="isOwner && group.invite_code" class="card-meta-container">
          <span class="label">Code: </span>
          <button class="copy-btn" @click.stop="copyToClipboard">
            {{ group.invite_code }}
          </button>
        </span>
      </div>
      <p class="card-text">
        {{ group.memberCount }} {{ group.memberCount === 1 ? 'member' : 'members' }}
      </p>
    </div>
  </article>
</template>

<script setup lang="ts">
  import type { Group } from '@/services/group';

  const props = defineProps<{
    group: Group
    isOwner: boolean
    isActive: boolean
  }>();

  defineEmits(
    [
      'toggle-menu'
    ]
  );

  async function copyToClipboard() {
    const joinUrl = `${window.location.origin}/join/${props.group.invite_code}`;
    await navigator.clipboard.writeText(joinUrl);
    alert('Copied to clipboard!'); // TODO: REMOVE AND USE A TOAST NOTIFICATION
  }
</script>

<style scoped>
.group-card {
  width: 100%;
  box-sizing: border-box;
  border-radius: 18px;
  padding: 20px;
  background: #fff;
  border: 1px solid rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
}

.card-topline {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-badge {
  display: inline-flex;
  padding: 6px 10px;
  border-radius: 999px;
  background: #dcfce7;
  color: #166534;
  font-size: 12px;
  font-weight: 700;
}

.member-badge {
  background: #dbeafe;
  color: #1d4ed8;
}

.menu-container {
  position: relative;
}

.menu-trigger {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  padding: 0 8px;
}

.menu-dropdown {
  position: absolute;
  right: 0;
  top: 100%;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  z-index: 10;
  padding: 4px 0;
  min-width: 100px;
}

.menu-dropdown button {
  display: block;
  width: 100%;
  padding: 8px 16px;
  text-align: left;
  border: none;
  background: none;
  cursor: pointer;
}

.menu-dropdown button:hover {
  background: #f9fafb;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.name-and-code {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.name-and-code h3 {
  margin: 12px 0 0;
  font-size: 1.1rem;
  color: #111827;
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-text {
  color: #4b5563;
  margin: 0;
  line-height: 1.6;
}

.card-meta-container {
  display: flex;
  align-items: baseline;
  gap: 6px;
  flex-shrink: 0;
}

.label {
  color: #6b7280;
}

.copy-btn {
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  padding: 2px 8px;
  cursor: pointer;
  font-family: monospace;
  transition: background 0.2s;
}

.copy-btn:hover {
  background: #e5e7eb;
}

@media (max-width: 640px) {
  .card-topline {
    align-items: flex-start;
  }

  .name-and-code {
    flex-direction: column;
    align-items: flex-start;
  }

  .card-meta-container {
    width: auto;
    flex-wrap: nowrap;
    align-items: center;
    align-self: flex-start;
  }

  .copy-btn {
    width: auto;
    display: inline-flex;
    align-items: center;
  }

  .menu-dropdown {
    min-width: 140px;
  }
}
</style>
