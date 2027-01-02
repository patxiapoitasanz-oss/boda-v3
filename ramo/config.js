// La web estática se conecta únicamente a los procedimientos del juego.
// El servidor local usa la misma migración en una base aislada.
window.RAMO_CONFIG = {
  invitation: 'https://patxiapoitasanz-oss.github.io/boda-v3/',
  scoreUrl: 'https://ramo-batres-2027.generousspice512.chatgpt.site',
  supabaseUrl: '',
  supabaseKey: ''
};
// El archivo portátil resuelve estos mismos nombres con recursos incrustados.
window.ramoAsset = file => 'assets/' + file;
