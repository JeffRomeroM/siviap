<template>
  <div>
    <!-- Botón para abrir modal -->
    <button class="open-modal-btn" @click="openModal">
      Registrar Colaborador
    </button>

    <!-- Modal -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal-card">
        <h2 class="title">Registro de Colaboradores</h2>

        <form @submit.prevent="handleRegister" class="auth-form">
          <label for="nombre">Nombre</label>
          <input
            v-model="nombre"
            type="text"
            placeholder="Nombre completo"
            required
          />

          <label for="email">Correo electrónico</label>
          <input
            v-model="email"
            type="email"
            placeholder="correo@ejemplo.com"
            required
          />

          <label for="password">Contraseña</label>
          <input
            v-model="password"
            type="password"
            placeholder="********"
            required
          />

          <button type="submit" :disabled="loading" class="btn">
            {{ loading ? "Registrando..." : "Registrarse" }}
          </button>
        </form>

        <p v-if="message" class="success">{{ message }}</p>
        <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

        <!-- Botón cerrar -->
        <button class="close-btn" @click="closeModal">✕</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { supabase } from "../../supabase/client";

const email = ref("");
const password = ref("");
const nombre = ref("");
const loading = ref(false);
const message = ref("");
const errorMessage = ref("");
const showModal = ref(false);

// Obtenemos el negocio actual desde el usuario autenticado
const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
const businessId = currentUser?.business_id || null;

const resetForm = () => {
  email.value = "";
  password.value = "";
  nombre.value = "";
  message.value = "";
  errorMessage.value = "";
  loading.value = false;
};

const openModal = () => {
  resetForm();
  showModal.value = true;
};

const closeModal = () => {
  resetForm();
  showModal.value = false;
};

const handleRegister = async () => {
  if (!businessId) {
    errorMessage.value = "No se pudo obtener el negocio actual.";
    return;
  }

  loading.value = true;
  errorMessage.value = "";
  message.value = "";

  const { data, error } = await supabase.auth.signUp({
    email: email.value,
    password: password.value,
  });

  if (error) {
    errorMessage.value = error.message;
    loading.value = false;
    return;
  }

  if (data.user) {
    const { error: dbError } = await supabase.from("users").insert([
      {
        id: data.user.id,
        email: email.value,
        nombre: nombre.value,
        rol: "colaborador",
        business_id: businessId,
      },
    ]);

    if (dbError) {
      errorMessage.value = dbError.message;
    } else {
      message.value =
        "Colaborador registrado correctamente. Revisa tu correo para confirmar tu cuenta.";
    }
  }

  loading.value = false;
};
</script>

<style scoped>
/* Botón abrir modal */
.open-modal-btn {
  background: #05884d;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  margin:10px;
}
.open-modal-btn:hover {
  background: #34ee9a;
}

/* Fondo oscuro */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
}

/* Caja modal */
.modal-card {
  background: #fff;
  padding: 24px;
  border-radius: 12px;
  width: 400px;
  position: relative;
  box-shadow: 0px 5px 15px rgba(0, 0, 0, 0.3);
}

.title {
  text-align: center;
  margin-bottom: 16px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.auth-form input {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
}

.btn {
  background: #05884d;
  color: white;
  border: none;
  padding: 10px;
  border-radius: 6px;
  cursor: pointer;
}
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Mensajes */
.success {
  color: green;
  margin-top: 10px;
  font-size: 14px;
}
.error {
  color: red;
  margin-top: 10px;
  font-size: 14px;
}

/* Botón cerrar */
.close-btn {
  position: absolute;
  top: 8px;
  right: 10px;
  background: transparent;
  border: none;
  font-size: 18px;
  cursor: pointer;
}
</style>
