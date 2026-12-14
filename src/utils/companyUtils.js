export function minutesToHours(minutesBalance = 0) {

    // Calcula a quantidade de horas inteiras
    const hours = Math.floor(minutesBalance / 60); // Descarta o decimais que serão obtido em 'minutesRest'

    // Calcula os minutos restantes
    const minutesRest = minutesBalance % 60;

    // Adiciona zero à esquerda se os minutos forem menores que 10
    const formatedHours = String(hours).padStart(2, "0");
    const formatedMinutes = String(minutesRest).padStart(2, "0");

    return `${formatedHours}:${formatedMinutes}`;
}