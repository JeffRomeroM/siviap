<template>
  <div class="admin-container">
    <h2>Usuarios del Negocio</h2>

    <!-- Tabla de usuarios -->
    <div class="usuarios-list">
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Email</th>
            <th>Rol</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in usuarios" :key="user.id">
            <td>{{ user.nombre }}</td>
            <td>{{ user.email }}</td>
            <td>
              <select v-model="user.rol" @change="updateRole(user)">
                <option value="colaborador">Colaborador</option>
                <option value="admin">Admin</option>
              </select>
            </td>
            <td>
              <button class="delete-btn" @click="deleteUser(user.id)">
                Eliminar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    <p v-if="successMessage" class="success">{{ successMessage }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { supabase } from "../../supabase/client";

const usuarios = ref([]);
const errorMessage = ref("");
const successMessage = ref("");

// Obtenemos el negocio actual desde el usuario autenticado
const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
const businessId = currentUser?.business_id || null;

// Traer lista de usuarios del negocio
const fetchUsuarios = async () => {
  if (!businessId) return;
  const { data, error } = await supabase
    .from("users")
    .select("id, nombre, email, rol")
    .eq("business_id", businessId);

  if (error) {
    errorMessage.value = error.message;
  } else {
    usuarios.value = data;
  }
};

// Actualizar rol de usuario
const updateRole = async (user) => {
  const { error } = await supabase
    .from("users")
    .update({ rol: user.rol })
    .eq("id", user.id);

  if (error) {
    errorMessage.value = "Error al actualizar rol: " + error.message;
  } else {
    successMessage.value = "Rol actualizado correctamente.";
    setTimeout(() => (successMessage.value = ""), 3000);
  }
};

// Eliminar usuario
const deleteUser = async (userId) => {
  if (!confirm("¿Seguro quieres eliminar este usuario?")) return;

  const { error } = await supabase
    .from("users")
    .delete()
    .eq("id", userId);

  if (error) {
    errorMessage.value = "Error al eliminar usuario: " + error.message;
  } else {
    usuarios.value = usuarios.value.filter((u) => u.id !== userId);
    successMessage.value = "Usuario eliminado correctamente.";
    setTimeout(() => (successMessage.value = ""), 3000);
  }
};

// Ejecutar al montar el componente
onMounted(() => {
  fetchUsuarios();
});
</script>

<style scoped>
.admin-container {
  padding: 24px;
  background: #f5f9f6;
  border-radius: 12px;
  max-width: 900px;
  margin: 0 auto;
}

h2 {
  color: #05884d;
  margin-bottom: 16px;
}

.usuarios-list table {
  width: 100%;
  border-collapse: collapse;
}
.usuarios-list th,
.usuarios-list td {
  padding: 8px 12px;
  border: 1px solid #ddd;
  text-align: left;
}
.usuarios-list th {
  background-color: #f0f0f0;
}

.usuarios-list select {
  padding: 4px;
  border-radius: 4px;
}

.delete-btn {
  background: #ef476f;
  color: #fff;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
}
.delete-btn:hover {
  background: #e03d63;
}

.error {
  color: #d00000;
  margin-top: 12px;
}

.success {
  color: #05884d;
  margin-top: 12px;
}
</style>
