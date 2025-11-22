



<template>
  <Navbar />
  <div class="visits-container">
    <header>
      <h2>Visitas Técnicas</h2>
      <button @click="openForm(null)" class="btn">+ Nueva Visita</button>
    </header>

    <div v-if="loading" class="loading">Cargando visitas...</div>
    <div v-else class="visits-grid">
      <VisitItem
        v-for="visit in visits"
        :key="visit.id"
        :visit="visit"
        @edit="openForm"
        @delete="deleteVisit"
      />
    </div>

    <!-- Modal -->
    <VisitForm
      v-if="showForm"
      :visit="selectedVisit"
      :businessType="businessType"
      @close="closeForm"
      @saved="fetchVisits"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../supabase/client'
import Navbar from '../components/navbar/Navbar.vue'
import VisitItem from '../components/visits/VisitsItem.vue'
import VisitForm from '../components/visits/VisitForm.vue'

const visits = ref([])
const loading = ref(false)
const showForm = ref(false)
const selectedVisit = ref(null)
const businessType = ref('') // ✅ Definido aquí


// Cargar visitas según rol y negocio
const fetchVisits = async () => {
  loading.value = true
  const currentUser = JSON.parse(localStorage.getItem('currentUser'))

  if (!currentUser?.business_id) {
    visits.value = []
    loading.value = false
    return
  }

  // let query = supabase
  //   .from('visits')
  //   .select('*')
  //   .eq('business_id', currentUser.business_id)
  //   .order('fecha', { ascending: false })

  let query = supabase
    .from('visits')
    .select(`
      *,
      users:tecnico_id (nombre)
    `) // 👈 esto trae el nombre del técnico
    .eq('business_id', currentUser.business_id)
    .order('fecha', { ascending: false })

  // Si el usuario NO es admin, solo puede ver sus visitas
  if (currentUser.rol !== 'admin') {
    query = query.eq('tecnico_id', currentUser.id) // ✅ corregido
  }

  const { data, error } = await query
  if (!error) visits.value = data
  loading.value = false
}


// Cargar tipo de negocio
const fetchBusinessType = async () => {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'))
  if (currentUser?.business_id) {
    const { data, error } = await supabase
      .from('businesses')
      .select('tipo')
      .eq('id', currentUser.business_id)
      .single()
    if (!error) businessType.value = data.tipo
  }
}

const openForm = (visit) => {
  selectedVisit.value = visit
  showForm.value = true
}

const closeForm = () => {
  showForm.value = false
  selectedVisit.value = null
}

const deleteVisit = async (id) => {
  if (confirm("¿Seguro que deseas eliminar esta visita?")) {
    await supabase.from('visits').delete().eq('id', id)
    fetchVisits()
  }
}

onMounted(() => {
  fetchBusinessType()
  fetchVisits()
})
</script>

<style scoped>
.visits-container {
  max-width: 1200px;
  margin: auto;
  padding: 20px;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.btn {
  background: #05884d;
  color: #fff;
  border: none;
  padding: 0.7rem 1.2rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
  transition: background 0.3s ease;
}
.btn:hover {
  background: #40916c;
}

/* Grid responsivo */
.visits-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.2rem;
}

/* Card de visitas (VisitItem) */
.visits-grid :deep(.visit-card) {
  background: #fff;
  border: 1px solid #dcdcdc;
  border-radius: 12px;
  padding: 1rem;
  box-shadow: 0 4px 10px rgba(0, 128, 0, 0.08);
  transition: transform 0.2s ease;
}
.visits-grid :deep(.visit-card:hover) {
  transform: translateY(-5px);
}

/* Loading */
.loading {
  text-align: center;
  color: #05884d;
  font-weight: bold;
}
</style>
