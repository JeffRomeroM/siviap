

<template>
  <Navbar/>
  <div class="admin-user">
    <LoginColaboradores />
    <div class="admin-content">
      <h1>Panel de Administración</h1>
      <p>Gestiona tus colaboradores y configura los permisos de acceso.</p>
      <Colaboradores /> 
    </div>
  </div>
    
</template>
<script setup>
import Navbar from '../navbar/Navbar.vue'
import LoginColaboradores from './LoginColaboradores.vue'
import Colaboradores from './Colaboradores.vue'
</script>
