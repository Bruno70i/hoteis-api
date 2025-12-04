<template>
  <div class="max-w-4xl mx-auto p-6">
    <div class="mb-8 bg-white p-6 rounded-lg shadow-md">
      <h2 class="text-2xl font-bold mb-4 text-gray-800">Buscar Hotéis</h2>
      <div class="flex gap-4">
        <select
          v-model="selectedCity"
          class="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        >
          <option value="" disabled>Selecione uma cidade</option>
          <option value="paris">Paris</option>
          <option value="london">London</option>
          <option value="new-york">New York</option>
          <!-- Adicione mais cidades conforme necessário -->
        </select>
        <button
          @click="searchHotels"
          :disabled="loading || !selectedCity"
          class="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {{ loading ? 'Buscando...' : 'Buscar' }}
        </button>
      </div>
      <p v-if="error" class="mt-4 text-red-500">{{ error }}</p>
    </div>

    <div v-if="hotels.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="(hotel, index) in hotels"
        :key="index"
        class="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
      >
        <div class="relative h-48">
          <img
            :src="hotel.image || 'https://via.placeholder.com/400x300?text=No+Image'"
            :alt="hotel.title"
            class="w-full h-full object-cover"
          />
          <div class="absolute top-0 right-0 bg-blue-600 text-white px-3 py-1 m-2 rounded-full text-sm font-bold">
            {{ hotel.rating || 'N/A' }}
          </div>
        </div>
        
        <div class="p-5">
          <h3 class="text-xl font-bold text-gray-800 mb-2 line-clamp-2">{{ hotel.title }}</h3>
          <p class="text-gray-600 text-sm mb-4 line-clamp-3">{{ hotel.description }}</p>
          
          <div class="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
            <span class="text-2xl font-bold text-blue-600">{{ hotel.price }}</span>
            <a
              :href="hotel.link"
              target="_blank"
              rel="noopener noreferrer"
              class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              Ver Detalhes
            </a>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else-if="!loading && hasSearched" class="text-center text-gray-500 py-12">
      Nenhum hotel encontrado para esta cidade.
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const selectedCity = ref('');
const hotels = ref([]);
const loading = ref(false);
const error = ref('');
const hasSearched = ref(false);

const searchHotels = async () => {
  if (!selectedCity.value) return;

  loading.value = true;
  error.value = '';
  hotels.value = [];
  hasSearched.value = true;

  try {
    const response = await fetch('https://web-production-eaf2e.up.railway.app/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ city: selectedCity.value }),
    });

    if (!response.ok) {
      throw new Error('Falha na comunicação com o servidor');
    }

    const data = await response.json();
    hotels.value = data;
  } catch (err) {
    console.error('Erro na busca:', err);
    error.value = 'Serviço de busca indisponível no momento';
  } finally {
    loading.value = false;
  }
};
</script>
