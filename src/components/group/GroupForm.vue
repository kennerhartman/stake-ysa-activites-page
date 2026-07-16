<template>
  <div class="group-form">
    <h2 class="form-title">{{ props.mode === 'create' ? 'Create Group' : 'Join Group' }}</h2>

    <div class="form-row">
      <label for="group-input">{{ props.mode === 'create' ? 'Group Name' : 'Invite Code' }}</label>
      <input
        id="group-input"
        v-model="inputValue"
        type="text"
        :placeholder="props.mode === 'create' ? 'Enter group name' : 'Enter invite code'"
      />
    </div>

    <div class="btn-container">
      <button class="btn btn-primary" @click="handleSubmit">
        {{ props.mode === 'create' ? 'Create' : 'Join' }}
      </button>
      <button class="btn btn-secondary" @click="$emit('close')">Cancel</button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue';

  const props = defineProps<{
    mode: 'create' | 'join'
  }>();

  const emit = defineEmits<{
    (e: 'close'): void
    (e: 'submit', value: string): void
  }>();

  const inputValue = ref('');

  function handleSubmit() {
    if (!inputValue.value.trim()) {
      return;
    }

    emit('submit', inputValue.value.trim());
  }
</script>

<style scoped>
.group-form {
  width: 100%;
  box-sizing: border-box;
}

.form-title {
  margin: 0 0 12px;
}

.form-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

input {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  font-size: 14px;
}

.btn-container {
  display: flex;
  gap: 10px;
}

@media (max-width: 640px) {
  .btn-container {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>
