<template>
  <div class="auth-container">
    
    <div class="auth-card">
      <h1>SIVIAP</h1>
      <h2 class="title">Iniciar Sesión</h2>
      <form @submit.prevent="handleLogin" class="auth-form">
        <label for="email">Correo electrónico</label>
        <input v-model="email" type="email" placeholder="correo@ejemplo.com" required/>
        <label for="password">Contraseña</label>
        <input v-model="password" type="password" placeholder="********" required/>
        <button type="submit" :disabled="loading" class="btn">
          {{ loading ? 'Ingresando...' : 'Iniciar Sesión' }}
        </button>
      </form>

      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

      <p class="register-link">
        ¿No tienes cuenta?
        <router-link to="/registrarse">Regístrate aquí</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { supabase } from '../../supabase/client'
import { useRouter } from 'vue-router'
const loading = ref(false)

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const router = useRouter()

// ...existing code...
const handleLogin = async () => {
  loading.value = true
  errorMessage.value = ''

  const { data: authData, error } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value,
  })

  if (error) {
    if (error.message.includes("Email not confirmed")) {
      errorMessage.value = "Por favor confirma tu correo antes de iniciar sesión."
    } else {
      errorMessage.value = error.message
    }
    loading.value = false
    return
  }

  const userId = authData.user.id

  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('id, nombre, email, rol, business_id')
    .eq('id', userId)
    .single()

  if (userError) {
    errorMessage.value = userError.message
    loading.value = false
  } else {
    localStorage.setItem('currentUser', JSON.stringify(userData))
    loading.value = false
    router.push('/visitas')
  }
}
</script>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #f5f9f6;
}

.auth-card {
  background: #fff;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 128, 0, 0.1);
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.auth-card h1 {
  color: #05884d;
  margin-bottom: 0.5rem;
}
.auth-card label{
  color: #05884d;
  margin-top: 0.5 rem;
  font-weight: bold;
  display: block;
  text-align: left;
}
.title {
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
  color: #05884d;
  font-weight: bold;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.auth-form input {
  padding: 0.8rem;
  border: 1px solid #dcdcdc;
  border-radius: 8px;
  outline: none;
  transition: border 0.2s ease;
}

.auth-form input:focus {
  border-color: #05884d;
}

.btn {
  background: #05884d;
  color: #fff;
  border: none;
  padding: 0.9rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
  transition: background 0.3s ease;
}

.btn:hover {
  background: #40916c;
}

.error {
  color: #d00000;
  margin-top: 1rem;
  font-size: 0.9rem;
}

.register-link {
  margin-top: 1.5rem;
  font-size: 0.9rem;
}

.register-link a {
  color: #2d6a4f;
  font-weight: bold;
  text-decoration: none;
}

.register-link a:hover {
  text-decoration: underline;
}
</style>
