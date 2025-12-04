const puppeteer = require('puppeteer-extra');
const dayjs = require('dayjs');

// Configuração
const DESTINATION = 'Guaruja';
const CHECKIN_DATE = dayjs().format('YYYY-MM-DD');
const CHECKOUT_DATE = dayjs().add(1, 'day').format('YYYY-MM-DD');

async function scrapeAirbnb(destination) {
    const dest = destination || DESTINATION;
    console.log(`[Airbnb] Iniciando scrape para: ${dest}...`);

    // Launch browser
    const browser = await puppeteer.launch({
        headless: true,
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || puppeteer.executablePath(),
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--single-process',
            '--window-size=1920,1080'
        ]
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });

    // Otimização: Bloquear imagens e fontes para economizar banda
    await page.setRequestInterception(true);
    page.on('request', (req) => {
        if (['image', 'font'].includes(req.resourceType())) {
            req.abort();
        } else {
            req.continue();
        }
    });

    // URL refinada com ordenação por menor preço e filtro de preço (50-300)
    // Nota: place_id removido para busca genérica por texto
    const url = `https://www.airbnb.com.br/s/${encodeURIComponent(dest)}/homes?checkin=${CHECKIN_DATE}&checkout=${CHECKOUT_DATE}&sort_by=3&refinement_paths[]=/homes&price_min=50&price_max=300`;
    console.log(`[Airbnb] Navegando para: ${url}`);

    try {
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });

        // Aguarda carregamento dos cards
        await page.waitForSelector('div[data-testid="card-container"]', { timeout: 30000 });

        const results = await page.evaluate(() => {
            const items = [];
            const cards = document.querySelectorAll('div[data-testid="card-container"]');

            cards.forEach(card => {
                if (items.length >= 20) return;

                const titleEl = card.querySelector('div[data-testid="listing-card-title"]');

                // Extração de preço via Regex (pega o último preço encontrado para lidar com descontos)
                const cardText = card.innerText;
                const priceMatches = cardText.match(/R\$\s?[\d.,]+/g);
                let priceText = priceMatches ? priceMatches[priceMatches.length - 1] : null;

                const linkEl = card.querySelector('a[target^="listing_"]') || card.querySelector('a[href^="/rooms"]');

                // Melhoria na extração de imagem para evitar foto de perfil do host
                const images = Array.from(card.querySelectorAll('img'));
                let imgEl = null;

                // 1. Tenta encontrar imagem com testid específico
                imgEl = card.querySelector('img[data-testid="card-img"]');

                // 2. Se não achar, procura por imagens que parecem ser do imóvel (não de usuário)
                if (!imgEl) {
                    imgEl = images.find(img => {
                        const src = img.src || '';
                        return !src.includes('user') && !src.includes('profile') && !src.includes('mugshot');
                    });
                }

                // 3. Fallback: pega a primeira imagem se ainda não tiver nada
                if (!imgEl && images.length > 0) {
                    imgEl = images[0];
                }

                const image = imgEl ? imgEl.src : null;

                if (titleEl && priceText && linkEl) {
                    items.push({
                        source: 'Airbnb',
                        title: titleEl.innerText.trim(),
                        price: priceText.trim(),
                        link: linkEl.href,
                        image: image
                    });
                }
            });
            return items;
        });

        console.log(`[Airbnb] Encontrados ${results.length} resultados.`);
        await browser.close();
        return results;

    } catch (error) {
        console.error('[Airbnb] Erro:', error.message);
        await browser.close();
        return [];
    }
}

async function main(destination) {
    const dest = destination || DESTINATION;
    console.log(`[Airbnb] Iniciando extração para ${dest} (${CHECKIN_DATE} a ${CHECKOUT_DATE})`);

    const airbnbResults = await scrapeAirbnb(dest);

    console.log(`[Airbnb] Total de resultados: ${airbnbResults.length}`);
    console.log(JSON.stringify(airbnbResults, null, 2));

    const fs = require('fs');
    fs.writeFileSync('resultados.json', JSON.stringify(airbnbResults, null, 2));
    console.log('[Airbnb] Resultados salvos em resultados.json');
}

if (require.main === module) {
    main();
}

module.exports = { scrapeAirbnb };
