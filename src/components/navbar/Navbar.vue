<template>
  <header class="header">
    <!-- Móvil: botón hamburguesa y nombre a la derecha -->
    <div class="mobileHeader">
      <button class="hamburger" @click="menuOpen = true">☰</button>
      <div class="mobileTitle">
        <h3 class="appName">SIVIAP</h3>
        <span class="businessName">{{ businessName }}</span>
      </div>
    </div>

    <!-- Menú desktop -->
    <nav class="desktopNav">
      <ul>
        <li><router-link to="/visitas">Visitas</router-link></li>
        <li><router-link to="/inventario">Inventario</router-link></li>
        <li v-if="userRole === 'admin'"><router-link to="/admin">Admin</router-link></li>
      </ul>
    </nav>

    <!-- Usuario desktop -->
    <div class="desktopMenu">
      <span class="userName">{{ userName }} ({{ userRole }})</span>
      <button class="logoutBtn" @click="showModal = true">Cerrar sesión</button>
    </div>

    <!-- Sidebar móvil -->
    <div v-if="menuOpen" class="sidebarOverlay" @click.self="menuOpen = false">
      <div class="sidebar">
        

        <h2 class="sideTitle">{{ businessName }}</h2>
        <nav class="sideNav">
          <router-link to="/visitas" @click="menuOpen = false">Visitas</router-link>
          <router-link to="/inventario" @click="menuOpen = false">Inventario</router-link>
          <router-link v-if="userRole === 'admin'" to="/admin" @click="menuOpen = false">Admin</router-link>
        </nav>

        <!-- Usuario y cerrar sesión arriba -->
        <div class="sideBotton" >
          <div class="sideUser">{{ userName }} ({{ userRole }})</div>
          <button class="logoutBtn" @click="logoutAndClose">Cerrar sesión</button>
        </div>
      </div>
    </div>

    <!-- Modal cerrar sesión -->
    <div v-if="showModal" class="modalOverlay">
      <div class="modal">
        <h3>¿Cerrar sesión?</h3>
        <p>Tu sesión actual se cerrará y deberás volver a iniciar sesión.</p>
        <div class="modalActions">
          <button class="btn cancel" @click="showModal = false">Cancelar</button>
          <button class="btn confirm" @click="logout">Cerrar sesión</button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../../supabase/client'

const router = useRouter()
const showModal = ref(false)
const menuOpen = ref(false)
const businessName = ref('Mi Negocio')
const userName = ref('Usuario')
const userRole = ref('')

const user = JSON.parse(localStorage.getItem('currentUser'))
if (user) userName.value = user.nombre

const logout = () => {
  localStorage.removeItem('currentUser')
  showModal.value = false
  router.push('/login')
}

const logoutAndClose = () => {
  menuOpen.value = false
  logout()
}

const fetchBusiness = async () => {
  if (!user?.business_id) return
  const { data, error } = await supabase
    .from('businesses')
    .select('nombre')
    .eq('id', user.business_id)
    .single()
  if (!error && data) businessName.value = data.nombre
}

const fetchUserRole = async () => {
  if (!user?.id) return
  const { data, error } = await supabase
    .from('users')
    .select('rol')
    .eq('id', user.id)
    .single()
  if (!error && data) userRole.value = data.rol
}

onMounted(() => {
  fetchBusiness()
  fetchUserRole()
})
</script>

<style scoped>
/* Header general */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 1rem;
  border-bottom: 1px solid #d8d6d3;
  background-color: #fff;
  position: sticky;
  top: 0;
  z-index: 10;
}

/* Móvil: botón + título a la derecha */
.mobileHeader {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}
.mobileTitle {
  display: flex;
  flex-direction: column;
  margin-left: 50vw;
}
.appName {
  margin: 0;
  color: #05884d;
  font-weight: bold;
  font-family: 'Courier New', monospace;
}
.businessName {
  margin: 0;
  font-weight: 600;
  color: #05884d;
  opacity: 0.9;
  font-size: 0.9rem;
}

/* Menú desktop */
.desktopNav ul {
  display: flex;
  list-style: none;
  gap: 1.5rem;
  padding: 0;
  margin: 0;
}
.desktopNav a {
  text-decoration: none;
  color: #05884d;
  font-weight: 600;
  transition: 0.3s;
}

/* Usuario desktop */
.desktopMenu {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.userName {
  font-weight: 600;
}
.logoutBtn {
  background-color: #ee0808;
  color: #fff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  transition: 0.3s;
}
.logoutBtn:hover {
  background-color: #f86666;
}

/* Sidebar móvil */
.sidebarOverlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.35);
  z-index: 50;
}
.sidebar {
  width: 260px;
  height: 100%;
  background: #fff;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-shadow: 3px 0 10px rgba(0,0,0,0.15);
  animation: slideIn 0.25s ease forwards;
}
@keyframes slideIn {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}
.sideBotton {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.sideTitle {
  color: #05884d;
  font-size: 1.2rem;
  font-weight: bold;
  margin-top: 1rem;

}
.sideNav {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.sideNav a {
  text-decoration: none;
  color: #05884d;
  font-weight: 600;
  padding: 0.3rem 0;
}

/* Modal */
.modalOverlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.4);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 60;
}
.modal {
  background: #fff;
  padding: 2rem;
  border-radius: 12px;
  width: 90%;
  max-width: 400px;
  text-align: center;
}
.modal h3 {
  margin-bottom: 1rem;
  color: #05884d;
}
.modalActions {
  margin-top: 1.5rem;
  display: flex;
  justify-content: space-around;
}
.btn {
  padding: 0.6rem 1.2rem;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
}
.btn.cancel {
  background: #ddd;
  color: #333;
}
.btn.cancel:hover {
  background: #bbb;
}
.btn.confirm {
  background: #bb0101;
  color: #fff;
}
.btn.confirm:hover {
  background: #e63333;
}

/* Botón hamburguesa */
.hamburger {
  display: none;
  border: none;
  background: none;
  font-size: 1.7rem;
  cursor: pointer;
  color: #05884d;
}

/* Responsive móvil */
@media (max-width: 600px) {
  .hamburger { display: block; }
  .desktopMenu, .desktopNav { display: none; }
}
</style>
