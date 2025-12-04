function parsePrice(priceStr) {
    if (!priceStr) return Infinity;
    // Remove "R$", espaços (incluindo non-breaking spaces), e pontos de milhar
    // Substitui vírgula decimal por ponto
    const cleanStr = priceStr.replace(/[R$\s\.]/g, '').replace(',', '.');
    return parseFloat(cleanStr);
}

function slugify(text) {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-')         // Replace multiple - with single -
        .replace(/^-+/, '')             // Trim - from start of text
        .replace(/-+$/, '');            // Trim - from end of text
}

function unifyResults(airbnbResults = [], bookingResults = []) {
    console.log('[Unify] Iniciando unificação de resultados em memória...');

    const allData = [...airbnbResults, ...bookingResults];
    console.log(`[Unify] Total de itens para unificar: ${allData.length}`);

    // Ordenação
    allData.sort((a, b) => {
        const priceA = parsePrice(a.price);
        const priceB = parsePrice(b.price);
        return priceA - priceB;
    });

    console.log('[Unify] Resultados ordenados pelo menor preço.');
    console.log(`[Unify] Total unificado: ${allData.length} ofertas.`);

    return allData;
}

module.exports = { unifyResults, slugify };
