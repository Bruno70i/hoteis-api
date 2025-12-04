# Guia de Deploy (Exportação da API)

Para usar sua API em outro site (torná-la pública), você precisa hospedá-la.
Recomendo o **Railway** ou **Render** pois suportam o Puppeteer (necessário para seu scraper) facilmente.

## Opção Recomendada: Railway (Mais fácil para Puppeteer)

1.  Crie uma conta em [railway.app](https://railway.app/).
2.  Clique em **"New Project"** -> **"Deploy from GitHub repo"**.
3.  Selecione seu repositório `hoteis-api`.
4.  O Railway deve detectar automaticamente o `package.json` e o `Procfile`.
5.  **Importante:** Como você usa Puppeteer, pode ser necessário adicionar um "Buildpack" ou usar uma imagem Docker específica se der erro de "Chrome not found".
    - Se der erro, crie um arquivo chamado `Dockerfile` na raiz com este conteúdo:

    ```dockerfile
    FROM ghcr.io/puppeteer/puppeteer:latest
    
    USER root
    WORKDIR /usr/src/app
    
    COPY package*.json ./
    RUN npm ci
    
    COPY . .
    
    CMD [ "node", "server.js" ]
    ```

## Variáveis de Ambiente
No painel do seu provedor de hospedagem, lembre-se de configurar as variáveis se tiver (ex: `PORT` geralmente é automático, mas se tiver chaves de API, adicione lá).

## Consumindo a API
Após o deploy, você receberá uma URL (ex: `https://hoteis-api-production.up.railway.app`).
No seu site Nuxt, substitua `http://localhost:4000` por essa nova URL.

## ⚠️ Nota sobre "Fair Use" e Termos de Serviço

O Railway (e outros provedores gratuitos/baratos) possuem políticas contra "Bots de Usuário" e abuso de recursos.
- **Seu caso:** O seu projeto é um **Scraper/Automação**, o que geralmente é permitido, desde que não abuse (ex: não faça milhares de requisições por segundo).
- **Boas Práticas:** Como seu projeto já usa **Cron Jobs** (roda poucas vezes ao dia) e **Cache**, ele é "educado" e consome poucos recursos, o que reduz drasticamente o risco de ser classificado como "abuso".
- **Dica:** Se o Railway bloquear, você pode tentar serviços específicos para scraping como **Apify** ou **ScrapingBee**, mas para uso pessoal leve, o Railway costuma aceitar.
