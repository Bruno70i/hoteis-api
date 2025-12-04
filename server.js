const express = require('express');
const cors = require('cors');
const { execSync } = require('child_process');
const fs = require('fs');

// Tenta detectar o Chromium do sistema (Nixpacks/Linux)
try {
    console.log('[System] Tentando detectar Chromium...');
    const chromiumPath = execSync('which chromium').toString().trim();
    if (chromiumPath && fs.existsSync(chromiumPath)) {
        process.env.PUPPETEER_EXECUTABLE_PATH = chromiumPath;
        console.log(`[System] Chromium detectado e configurado em: ${chromiumPath}`);
    } else {
        console.log(`[System] Comando 'which chromium' retornou '${chromiumPath}', mas arquivo não existe ou é inválido.`);
    }
} catch (e) {
    console.log('[System] Chromium não detectado no PATH do sistema. O Puppeteer tentará usar a versão bundled (se houver).');
    console.error(`[System] Erro na detecção: ${e.message}`);
}

require('./src/cron'); // Inicia o agendador
const path = require('path');
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors()); // Habilita CORS para todas as rotas

// Health Check para o Railway
app.get('/', (req, res) => {
    res.send('API Scraper Online');
});

app.use(express.static('public'));
app.use(express.json());

// Rota para buscar dados cacheados de uma cidade
app.post('/api/search', async (req, res) => {
    const { city } = req.body;

    if (!city) {
        return res.status(400).json({ error: 'Cidade é obrigatória' });
    }

    console.log(`[API] Buscando dados em cache para: ${city}`);

    // Lê EXCLUSIVAMENTE de public/cache/
    const filePath = path.join(__dirname, 'public', 'cache', `${city}.json`);

    if (fs.existsSync(filePath)) {
        try {
            const data = fs.readFileSync(filePath, 'utf8');
            const jsonData = JSON.parse(data);
            res.json(jsonData);
        } catch (error) {
            console.error('[API] Erro ao ler cache:', error);
            res.status(500).json({ error: 'Erro ao ler dados do cache' });
        }
    } else {
        console.log(`[API] Cache não encontrado para ${city}. Retornando vazio.`);
        res.json([]);
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
