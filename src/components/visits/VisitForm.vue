<template>
  <div class="modal-overlay">
    <div class="modal-card">
      <h2>{{ visit ? 'Editar Visita' : 'Nueva Visita' }}</h2>

      <form @submit.prevent="saveVisit" class="form">
        <label>Fecha</label>
        <input type="date" v-model="form.fecha" required />

        <label>Tipo de Visita</label>
        <input type="text" v-model="form.tipo_visita" required />

        <label>{{ isVeterinaria ? 'Ganadero' : 'Productor' }}</label>
        <input type="text" v-model="form.productor_ganadero" required />

        <label>Celular</label>
        <input type="text" v-model="form.celular" />

        <label>Comunidad</label>
        <input type="text" v-model="form.comunidad" required />

        <!-- SOLO veterinaria -->
        <template v-if="isVeterinaria">
          <label>Finca</label>
          <input type="text" v-model="form.finca" />

          <label>Ganado</label>
          <input type="text" v-model="ganadoTemp" @input="updateCultivoGanado" />

          <label>Cantidad de animales</label>
          <input type="number" v-model="form.cantidad_animales" min="0" />

          <label>Estado General</label>
          <input type="text" v-model="form.estado_general" />

          <label>Diagnóstico</label>
          <textarea v-model="form.diagnostico"></textarea>

          <label>Tratamiento</label>
          <textarea v-model="form.tratamiento"></textarea>
        </template>

        <!-- SOLO agroservicio -->
        <template v-else>
          <label>Cultivo</label>
          <input type="text" v-model="cultivoTemp" @input="updateCultivoGanado" />

          <label>Área de cultivo (ha)</label>
          <input type="text" v-model="form.area_cultivo" />

          <label>Hallazgos</label>
          <textarea v-model="form.hallazgos"></textarea>
        </template>

        <label>Recomendaciones</label>
        <textarea v-model="form.recomendaciones"></textarea>

        <label>Observaciones</label>
        <textarea v-model="form.observaciones"></textarea>

        <label>Próxima visita</label>
        <input type="date" v-model="form.proxima_visita" />


        <label>Ubicación</label>
        <input type="text" v-model="form.ubicacion" placeholder="Coordenadas o dirección" />

        <div class="form-actions">
          <button type="submit" class="btn">{{ visit ? 'Actualizar' : 'Guardar' }}</button>
          <button type="button" class="btn cancel" @click="$emit('close')">Cancelar</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch, computed } from 'vue'
import { supabase } from '../../supabase/client'

const props = defineProps({
  visit: Object,
  businessType: String // veterinaria o agroservicio
})
const emit = defineEmits(['close', 'saved'])

// Formulario reactivo con cultivo_ganado
const form = reactive({
  fecha: '',
  tipo_visita: '',
  productor_ganadero: '',
  celular: '',
  comunidad: '',
  finca: '',
  cultivo_ganado: '',
  cantidad_animales: '',
  area_cultivo: '',
  estado_general: '',
  hallazgos: '',
  diagnostico: '',
  tratamiento: '',
  recomendaciones: '',
  observaciones: '',
  proxima_visita: '',
  ubicacion: ''
})

// Campos temporales para mostrar en frontend
const cultivoTemp = ref('')
const ganadoTemp = ref('')

// Computed para detectar tipo de negocio
const isVeterinaria = computed(() => props.businessType === 'veterinaria')

// Cuando se edita, rellenar formulario y campos temporales
watch(() => props.visit, (v) => {
  if (v) {
    Object.assign(form, v)
    cultivoTemp.value = isVeterinaria.value ? '' : v.cultivo_ganado || ''
    ganadoTemp.value = isVeterinaria.value ? v.cultivo_ganado || '' : ''
  } else {
    Object.keys(form).forEach(k => form[k] = '')
    cultivoTemp.value = ''
    ganadoTemp.value = ''
  }
}, { immediate: true })

// Sincronizar cultivo/ganado con campo único
const updateCultivoGanado = () => {
  form.cultivo_ganado = isVeterinaria.value ? ganadoTemp.value : cultivoTemp.value
}

// Guardar visita
const saveVisit = async () => {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'))
  if (!currentUser) {
    alert("Usuario no autenticado")
    return
  }

  updateCultivoGanado()

  // Convertir campos numéricos vacíos a null
  const payload = {
    ...form,
    tecnico_id: currentUser.id,
    business_id: currentUser.business_id,
    cantidad_animales: form.cantidad_animales === '' ? null : Number(form.cantidad_animales),
    area_cultivo: form.area_cultivo === '' ? null : Number(form.area_cultivo)
  }

  let error
  if (props.visit) {
    ({ error } = await supabase.from('visits').update(payload).eq('id', props.visit.id))
  } else {
    ({ error } = await supabase.from('visits').insert([payload]))
  }

  if (error) {
    console.error("Error guardando visita:", error.message)
    alert("Error: " + error.message)
  } else {
    emit('saved')
    emit('close')
  }
}

</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  background: rgba(0,0,0,0.5);
  display: flex; justify-content: center; align-items: center;
}
.modal-card {
  background: #fff;
  padding: 2rem;
  border-radius: 12px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}
.form {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}
input, textarea, select {
  padding: 0.6rem;
  border: 1px solid #ccc;
  border-radius: 6px;
}
.form-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 1rem;
}
.btn {
  background: #05884d;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  cursor: pointer;
}
.cancel {
  background: #ccc;
  color: #333;
}
</style>
