<template>
  <div class="form-container">
    <form class="auth-form">
      <h2 class="form-title">
        {{ props.isSignupForm ? 'Sign Up' : 'Login' }}
      </h2>

      <div v-if="props.isSignupForm" class="form-row">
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

          <button @click="isPasswordVisible = !isPasswordVisible" type="button" class="btn btn-secondary">
            {{ isPasswordVisible ? 'Hide' : 'Show' }}

          </button>
        </div>
      </div>

      <div class="form-actions form-group">
        <button v-if="props.isSignupForm" @click.prevent="handleSignUp" class="btn btn-primary">Sign Up</button>
        <button v-else @click.prevent="handleSignIn" class="btn btn-secondary">Sign In</button>
      </div>

      <div v-if="!props.isSignupForm" class="form-footer">
        <p>
          Don't have an account?
          <router-link v-if="!props.isSignupForm" to="/signup">Create one</router-link>
          <router-link v-else to="/login">Login</router-link>
        </p>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">

  import { ref } from "vue";
  import { useRouter } from "vue-router";

  import { authService } from "../services/auth";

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
      alert("Please fill in all fields");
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
      alert("Please fill in all fields");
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
.form-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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

.form-title {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
  font-size: 24px;
  font-weight: 700;
}

.form-footer {
    text-align: center;
    font-size: 14px;
}

.form-group {
  margin-bottom: 20px;
  min-width: 0;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
}

label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #333;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.form-input {
  width: 100%;
  display: block;
  box-sizing: border-box;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s ease;
  font-family: inherit;
  background: #f9f9f9;
}

.form-input:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
}

.form-input::placeholder {
  color: #999;
}

.form-actions {
  display: grid;
  gap: 12px;
  margin-top: 30px;
}

.password-container {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-family: inherit;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.btn-primary:active {
  transform: translateY(0);
}

.btn-secondary {
  background: #f0f0f0;
  color: #333;
  border: 2px solid #e0e0e0;
}

.btn-secondary:hover {
  background: #e8e8e8;
  border-color: #d0d0d0;
}

.btn-secondary:active {
  background: #ddd;
}

@media (max-width: 600px) {
  .form-container {
    min-height: 100svh;
    padding: 0;
  }

  .auth-form {
    padding: 30px 20px;
    margin: 16px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .form-actions {
    grid-template-columns: 1fr;
  }
}
</style>
