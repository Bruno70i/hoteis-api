const express = require('express');
const cors = require('cors'); // Importa o cors
require('./src/cron'); // Inicia o agendador
const fs = require('fs');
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
