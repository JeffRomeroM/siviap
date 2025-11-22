<template>
  <div class="auth-container">
    <div class="auth-card">
      <h1>SIVIAP</h1>
      <h2 class="title">Registrar Negocio</h2>
      <form @submit.prevent="handleRegister" class="auth-form">
        <label for="name">Nombre completo</label>
        <input v-model="name" type="text" placeholder="Ej: Juan Pérez" required />

        <label for="businessName">Nombre del negocio</label>
        <input v-model="businessName" type="text" placeholder="Ej: AgroCampo" required />

        <label for="businessType">Tipo de negocio</label>
        <select v-model="businessType" required>
          <option value="">Seleccione tipo de negocio</option>
          <option value="veterinaria">Veterinaria</option>
          <option value="agroservicio">Agroservicio</option>
        </select>

        <label for="email">Correo electrónico</label>
        <input v-model="email" type="email" placeholder="correo@ejemplo.com" required />

        <label for="password">Contraseña</label>
        <input v-model="password" type="password" placeholder="********" required />

        <button type="submit" :disabled="loading" class="btn">
          {{ loading ? 'Registrando...' : 'Registrar' }}
        </button>
      </form>

      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
      <p v-if="successMessage" class="success">{{ successMessage }}</p>

      <p class="register-link">
        ¿Ya tienes cuenta?
        <router-link to="/login">Inicia sesión aquí</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { supabase } from '../../supabase/client'
import { useRouter } from 'vue-router'

const name = ref('')
const businessName = ref('')
const businessType = ref('')
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const loading = ref(false)
const router = useRouter()

const handleRegister = async () => {
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  // 1. Crear usuario en Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: email.value,
    password: password.value,
    options: { data: { name: name.value, role: 'admin' } }
  })

  if (authError) {
    errorMessage.value = authError.message
    loading.value = false
    return
  }

  const userId = authData?.user?.id

  // 2. Crear negocio
  if (userId) {
    const { data: businessData, error: businessError } = await supabase
      .from('businesses')
      .insert([{ nombre: businessName.value, tipo: businessType.value, contacto: email.value }])
      .select()
      .single()

    if (businessError) {
      errorMessage.value = businessError.message
      loading.value = false
      return
    }

    // 3. Registrar usuario en tabla users
    const { error: userError } = await supabase
      .from('users')
      .insert([{
        id: userId,
        nombre: name.value,
        email: email.value,
        rol: 'admin',
        business_id: businessData.id
      }])

    if (userError) {
      errorMessage.value = userError.message
      loading.value = false
      return
    }
  }

  // ✅ Mostrar mensaje de confirmación
  successMessage.value = 'Registro exitoso. Revisa tu correo y confirma tu cuenta antes de iniciar sesión.'

  // ✅ Limpiar campos
  name.value = ''
  businessName.value = ''
  businessType.value = ''
  email.value = ''
  password.value = ''

  // ✅ Redirigir al login en 3 segundos
  setTimeout(() => {
    router.push('/login')
  }, 3000)

  loading.value = false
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

.auth-card label {
  color: #05884d;
  margin-top: 0.5rem;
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

.auth-form input,
.auth-form select {
  padding: 0.8rem;
  border: 1px solid #dcdcdc;
  border-radius: 8px;
  outline: none;
  transition: border 0.2s ease;
}

.auth-form input:focus,
.auth-form select:focus {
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

.success {
  color: #05884d;
  margin-top: 1rem;
  font-size: 0.9rem;
  font-weight: bold;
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
