<template>
  <p>Joining group...</p>
</template>

<script setup lang="ts">
  import { onMounted } from 'vue';
  import { useRoute, useRouter } from 'vue-router';

  import { groupService } from '@/services/group';

  const route = useRoute();
  const router = useRouter();

  onMounted(async () => {
    const inviteCode = route.params.code as string;

    try {
      await groupService.joinGroup(inviteCode.trim());
    } catch (err) {
      console.error('Join failed', err);
      alert('Unable to join group. Check the code and try again.'); // TODO: REMOVE AND USE A TOAST NOTIFICATION
    } finally {
      router.push('/dashboard');
    }
  });
</script>
