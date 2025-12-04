const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const dayjs = require('dayjs');
const fs = require('fs');

puppeteer.use(StealthPlugin());

// Configuração
const DESTINATION = 'Guaruja';
const CHECKIN_DATE = dayjs().format('YYYY-MM-DD');
const CHECKOUT_DATE = dayjs().add(1, 'day').format('YYYY-MM-DD');

async function scrapeBooking(destination) {
    const dest = destination || DESTINATION;
    console.log(`[Booking] Iniciando scrape para: ${dest}...`);

    const browser = await puppeteer.launch({
        headless: true,
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || puppeteer.executablePath(),
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--single-process',
            '--window-size=1920,1080',
            '--disable-blink-features=AutomationControlled'
        ]
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });

    const url = `https://www.booking.com/searchresults.pt-br.html?ss=${encodeURIComponent(dest)}&checkin=${CHECKIN_DATE}&checkout=${CHECKOUT_DATE}&order=price`;
    console.log(`[Booking] Navegando para: ${url}`);

    try {
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });

        try {
            await page.waitForSelector('div[data-testid="property-card"]', { timeout: 30000 });
        } catch (e) {
            console.log('[Booking] Timeout aguardando seletor de card. Pode não haver resultados ou bloqueio.');
            await page.screenshot({ path: 'booking_error.png' });
            throw e;
        }

        const results = await page.evaluate(() => {
            const items = [];
            const cards = document.querySelectorAll('div[data-testid="property-card"]');

            cards.forEach(card => {
                if (items.length >= 20) return;

                const titleEl = card.querySelector('div[data-testid="title"]');
                const priceEl = card.querySelector('span[data-testid="price-and-discounted-price"]');
                const linkEl = card.querySelector('a[data-testid="title-link"]');

                const imgEl = card.querySelector('img[data-testid="image"]');
                const image = imgEl ? imgEl.src : null;

                if (titleEl && priceEl && linkEl) {
                    items.push({
                        source: 'Booking',
                        title: titleEl.innerText.trim(),
                        price: priceEl.innerText.trim(),
                        link: linkEl.href,
                        image: image
                    });
                }
            });
            return items;
        });

        console.log(`[Booking] Encontrados ${results.length} resultados.`);
        await browser.close();
        return results;

    } catch (error) {
        console.error('[Booking] Erro:', error.message);
        await browser.close();
        return [];
    }
}

async function main(destination) {
    const dest = destination || DESTINATION;
    console.log(`[Booking] Iniciando extração para ${dest} (${CHECKIN_DATE} a ${CHECKOUT_DATE})`);

    const bookingResults = await scrapeBooking(dest);

    console.log(`[Booking] Total de resultados: ${bookingResults.length}`);

    fs.writeFileSync('resultados_booking.json', JSON.stringify(bookingResults, null, 2));
    console.log('[Booking] Resultados salvos em resultados_booking.json');
}

if (require.main === module) {
    main();
}

module.exports = { scrapeBooking };
