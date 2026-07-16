<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="props.modelValue" class="modal-overlay" @click.self="close">
        <div class="modal-content">
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
  const props = defineProps<{ modelValue: boolean }>();
  const emit = defineEmits(['update:modelValue']);

  function close() {
    emit('update:modelValue', false);
  }
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  padding: 20px;
  box-sizing: border-box;
}

.modal-content {
  background: white;
  padding: 20px;
  border-radius: 12px;
  width: 100%;
  max-width: 560px;
  box-shadow: 0 10px 30px rgba(2, 6, 23, 0.25);
  font-family: 'Nunito', sans-serif;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
