<template>
  <div class="container">
    <form class="auth-form">
      <h2 class="form-title">
        {{ props.isSignupForm ? 'Sign Up' : 'Login' }}
      </h2>

      <div v-if="props.isSignupForm" class="auth-form-row">
        <div class="form-group">
          <label for="firstName">First Name</label>
          <input
            id="firstName"
            v-model="firstName"
            type="text"
            placeholder="First name"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="lastName">Last Name</label>
          <input
            id="lastName"
            v-model="lastName"
            type="text"
            placeholder="Last name"
            class="form-input"
          />
        </div>
      </div>

      <div class="form-group">
        <label for="email">Email</label>
        <input
          id="email"
          v-model="email"
          type="email"
          placeholder="Enter your email address"
          class="form-input"
        />
      </div>

      <div class="form-group">
        <label for="password">Password</label>
        <div class="password-container">
          <input
            id="password"
            v-model="password"
            :type="isPasswordVisible ? 'text' : 'password'"
            placeholder="Enter your password"
            class="form-input"
          />

          <button @click="isPasswordVisible = !isPasswordVisible" type="button" class="link-btn">
            {{ isPasswordVisible ? 'Hide' : 'Show' }}

          </button>
        </div>
      </div>

      <div class="form-actions form-group">
        <button v-if="props.isSignupForm" @click.prevent="handleSignUp" class="btn btn-primary">Sign Up</button>
        <button v-else @click.prevent="handleSignIn" class="btn btn-primary">Sign In</button>
      </div>

      <div v-if="!props.isSignupForm" class="form-footer">
        <p>
          Don't have an account?
          <router-link v-if="!props.isSignupForm" to="/signup" class="link-btn">Create one</router-link>
        </p>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">

  import { ref } from "vue";
  import { useRouter } from "vue-router";

  import { authService } from "@/services/auth";

  const props = defineProps<{
    isSignupForm: boolean;
  }>();

  const router = useRouter();

  const email = ref("");
  const password = ref("");
  const firstName = ref("");
  const lastName = ref("");
  const isPasswordVisible = ref(false);

  async function handleSignUp() {
    if (!email.value || !password.value || !firstName.value || !lastName.value) {
      alert("Please fill in all fields"); // TODO: REMOVE AND USE AN INLINE INDICATOR
      return;
    }

    authService.signUp(email.value, password.value, firstName.value, lastName.value)
      .then(() => {
        router.push('/dashboard');
      })
      .catch((error) => {
        console.error("Error signing up:", error);
      });
  }

  async function handleSignIn() {
    if (!email.value || !password.value) {
      alert("Please fill in all fields"); // TODO: REMOVE AND USE AN INLINE INDICATOR
      return;
    }

    authService.signIn(email.value, password.value)
      .then(() => {
        router.push('/dashboard');
      })
      .catch((error) => {
        console.error("Error signing in:", error);
      });
  }

</script>

<style scoped>
.container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0;
  width: 100%;
}

.auth-form {
  background: white;
  padding: clamp(24px, 4vw, 40px);
  border-radius: 20px;
  box-shadow: 0 24px 70px rgba(15, 23, 42, 0.25);
  width: 100%;
  max-width: 560px;
  margin: 0 24px;
}

.auth-form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.password-container {
  display: flex;
  gap: 8px;
}

.link-btn {
  background: transparent;
  color: #667eea;
  font-weight: 600;
  border: none;
  font-size: 14px;
  cursor: pointer;
  padding: 0 8px;
  white-space: nowrap;
  text-decoration: none;
}

@media (max-width: 600px) {
  .auth-form {
    margin: 0px;
    padding: 24px 20px;
  }

  .auth-form-row {
    display: flex;
    flex-direction: column;
  }
}

@media (max-width: 450px) {
  .password-container {
    flex-direction: column;
    align-items: flex-end;
  }

  .link-btn {
    padding-top: 8px;
  }
}
</style>
