<template>
  <div class="visit-card" :class="isVeterinaria ? 'veterinaria' : 'agroservicio'">
    <header>
      <h3>
        {{ visit.productor_ganadero }}
        <span>{{ visit.fecha }}</span>
      </h3>   
      <p class="autor">{{ visit.users?.nombre || 'Técnico' }}</p>
    </header>

    <div class="visit-details">
      <div class="row"><strong>Tipo de Visita:</strong> {{ visit.tipo_visita }}</div>
      <div class="row"><strong>Celular:</strong> {{ visit.celular }}</div>
      <div class="row" v-if="isVeterinaria"><strong>Finca:</strong> {{ visit.finca }}</div>
      <div class="row"><strong>Cultivo/Ganado:</strong> {{ visit.cultivo_ganado }}</div>
      <div class="row" v-if="!isVeterinaria"><strong>Área de cultivo (ha):</strong> {{ visit.area_cultivo }}</div>
      <div class="row" v-if="isVeterinaria"><strong>Cantidad de animales:</strong> {{ visit.cantidad_animales }}</div>
      <div class="row" v-if="isVeterinaria"><strong>Estado general:</strong> {{ visit.estado_general }}</div>
      <div class="row" v-if="isVeterinaria"><strong>Diagnóstico:</strong> {{ visit.diagnostico }}</div>
      <div class="row" v-if="isVeterinaria"><strong>Tratamiento:</strong> {{ visit.tratamiento }}</div>
      <div class="row" v-if="!isVeterinaria"><strong>Hallazgos:</strong> {{ visit.hallazgos }}</div>
      <div class="row"><strong>Observaciones:</strong> {{ visit.observaciones }}</div>
      <div class="row"><strong>Comunidad:</strong> {{ visit.comunidad }}</div>
      <div class="row"><strong>Recomendaciones:</strong> {{ visit.recomendaciones }}</div>
      <div class="row"><strong>Próxima Visita:</strong> {{ visit.proxima_visita }}</div>
    </div>

    <div class="actions">
      <button @click="$emit('edit', visit)">✏️ Editar</button>
      <button @click="$emit('delete', visit.id)">🗑️ Eliminar</button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  visit: Object,
  businessType: String
})



const isVeterinaria = props.businessType === 'veterinaria'
</script>

<style scoped>
/* Card individual */
.visit-card {
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.07);
  padding: 1.1rem;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.visit-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.1);
}

/* Título */
header h3 {
  font-size: 1.1rem;
  margin: 0 0 0.8rem 0;
  color: #05884d;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
header h3 span {
  font-size: 0.9rem;
  color: #666;
  font-weight: normal;
}
.autor {
  font-size: 0.85rem;
  color: #444;
  margin: 0;
  font-weight: 500;
}


/* Detalles */
.visit-details {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 0.9rem;
}
.row strong {
  color: #05884d;
  min-width: 120px;
  display: inline-block;
}

/* Acciones */
.actions {
  display: flex;
  gap: 0.6rem;
  justify-content: flex-end;
}
.actions button {
  background: #05884d;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.4rem 0.9rem;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.2s;
}
.actions button:hover {
  background: #40916c;
}
</style>
