'use strict';
// El motor y el marcador comparten el objeto 6. Cada personaje le da su aspecto
// y su nombre. El apodo y la puntuación pertenecen al jugador que lo elige.
globalThis.RamoCharacters = (() => {
  const players = [
    {id:'pablito', name:'Pablito', cover:'player', recovery:'yogur', item:'Yogourt',
      voices:true, duration:5290},
    {id:'maria', name:'María', cover:'maria', recovery:'muela', item:'Muela',
      profile:'Hermana del novio y odontóloga', voices:false, ending:'fatigue', duration:3900},
    {id:'guillermo', name:'Guillermo', cover:'guillermo', recovery:'codigo', item:'Código',
      profile:'«Cuervo» · Departamento de Simulación', voices:false, ending:'overload', duration:4850},
    {id:'vincent', name:'Vincent', cover:'vincent', recovery:'freschello', item:'Freschello',
      profile:'CD Castellón · Dorsal 69 · Perreo de la muerte', voices:true, ending:'dance', duration:5290}
  ];
  const find = id => players.find(player => player.id === id) || players[0];
  const itemName = (player, kind) => kind === 6 ? player.item : RamoRules.labels[kind];

  // El retrato se busca en el catálogo, nunca en una URL de la clasificación.
  function badge(id) {
    const player=players.find(p=>p.id===id);
    const el=document.createElement('i');
    el.className='score-face';
    el.setAttribute('role','img');
    if(player){
      el.dataset.player=player.id;
      const portrait=document.createElement('i');
      portrait.className='portrait';
      el.append(portrait)
    }
    // Algunas prácticas de ediciones anteriores no registraron su personaje.
    el.title=player?player.name:'Personaje sin registrar';
    el.setAttribute('aria-label',el.title);
    return el
  }

  function selector(initial, onChange) {
    const field = document.getElementById('characters');
    const runner = document.querySelector('.runner');
    function show(player) {
      document.body.dataset.character = player.id;
      runner.src = ramoAsset(player.cover + '.webp');
      runner.alt = '';
    }
    for (const player of players) {
      const label = document.createElement('label');
      label.className = 'choice';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'personaje';
      radio.value = player.id;
      radio.id = 'select-' + player.id;
      radio.checked = player === initial;
      const tile = document.createElement('span');
      tile.className = 'tile';
      tile.innerHTML = '<span class="portrait" aria-hidden="true"></span>' +
        '<span class="choice-name"></span><svg aria-hidden="true"><use href="#check"/></svg>';
      tile.querySelector('.choice-name').textContent = player.name;
      radio.onchange = () => {
        if (radio.checked) { show(player); onChange(player) }
      };
      label.append(radio, tile);
      field.append(label)
    }
    show(initial)
  }
  return {find, itemName, selector, badge};
})();
