const fs = require('fs');
const path = require('path');
const { scrapeAirbnb } = require('./src/scrapers/airbnb');
const { scrapeBooking } = require('./src/scrapers/booking');
const { unifyResults } = require('./src/utils');
const cities = require('./src/config/cities');

// Garante que a pasta de cache existe
const CACHE_DIR = path.join(__dirname, 'public', 'cache');
if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
}

async function updateCityCache(city) {
    console.log(`[UpdateData] Atualizando cache para: ${city}...`);
    try {
        // Executa scrapers em paralelo
        console.log(`[UpdateData] Rodando scrapers para ${city}...`);
        const [airbnbResults, bookingResults] = await Promise.all([
            scrapeAirbnb(city),
            scrapeBooking(city)
        ]);

        // Unifica resultados
        const unifiedResults = unifyResults(airbnbResults, bookingResults);

        // Salva o arquivo JSON específico da cidade na pasta cache
        const filePath = path.join(CACHE_DIR, `${city}.json`);
        fs.writeFileSync(filePath, JSON.stringify(unifiedResults, null, 2));

        console.log(`[UpdateData] Dados de ${city} salvos em ${filePath}`);
    } catch (error) {
        console.error(`[UpdateData] Erro ao atualizar ${city}:`, error);
    }
}

async function runBatch() {
    console.log('=== [UpdateData] Iniciando Atualização de Dados ===');
    const startTime = Date.now();

    for (const city of cities) {
        await updateCityCache(city);
    }

    const duration = (Date.now() - startTime) / 1000;
    console.log(`=== [UpdateData] Atualização Finalizada em ${duration}s ===`);
}

// Se rodar diretamente: node update_data.js
if (require.main === module) {
    runBatch();
}

module.exports = { runBatch };
