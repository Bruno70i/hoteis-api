const cron = require('node-cron');
const { runBatch } = require('../update_data');

console.log('[Cron] Agendador iniciado.');

// Executa imediatamente ao iniciar
console.log('[Cron] Executando tarefa inicial...');
runBatch();

// Agendar para 07:00 e 17:00
// Cron format: minute hour day-of-month month day-of-week
cron.schedule('0 7,17 * * *', () => {
    console.log('[Cron] Executando tarefa agendada (07:00/17:00)...');
    runBatch();
});

console.log('[Cron] Tarefas agendadas para 07:00 e 17:00.');
