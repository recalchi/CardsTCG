const types = {
 'Effect Monster':'Monstro de Efeito','Normal Monster':'Monstro Normal','Fusion Monster':'Monstro de Fusão',
 'Spell Card':'Magia','Trap Card':'Armadilha','Synchro Monster':'Monstro Sincro','XYZ Monster':'Monstro Xyz',
 'Link Monster':'Monstro Link','Ritual Effect Monster':'Monstro Ritual de Efeito','Ritual Monster':'Monstro Ritual',
 'Skill Card':'Habilidade',Token:'Ficha','Flip Effect Monster':'Monstro de Efeito de Virar',
 'Flip Tuner Effect Monster':'Monstro Regulador de Efeito de Virar','Gemini Monster':'Monstro Gêmeos',
 'Normal Tuner Monster':'Monstro Normal Regulador','Pendulum Effect Fusion Monster':'Monstro Pêndulo de Fusão e Efeito',
 'Pendulum Effect Monster':'Monstro Pêndulo de Efeito','Pendulum Effect Ritual Monster':'Monstro Pêndulo Ritual de Efeito',
 'Pendulum Flip Effect Monster':'Monstro Pêndulo de Efeito de Virar','Pendulum Normal Monster':'Monstro Pêndulo Normal',
 'Pendulum Tuner Effect Monster':'Monstro Pêndulo Regulador de Efeito','Spirit Monster':'Monstro Espírito',
 'Synchro Pendulum Effect Monster':'Monstro Sincro Pêndulo de Efeito','Synchro Tuner Monster':'Monstro Sincro Regulador',
 'Toon Monster':'Monstro Toon','Tuner Monster':'Monstro Regulador','Union Effect Monster':'Monstro União de Efeito',
 'XYZ Pendulum Effect Monster':'Monstro Xyz Pêndulo de Efeito',
 Fusion:'Fusão',Ritual:'Ritual',Synchro:'Sincro',XYZ:'Xyz',Pendulum:'Pêndulo',Link:'Link',Monster:'Monstro',
 Normal:'Normal',Effect:'Efeito',Tuner:'Regulador'
};
const races = {
 Aqua:'Aqua',Beast:'Besta','Beast-Warrior':'Besta-Guerreira',Continuous:'Contínua',Counter:'Resposta',
 'Creator God':'Deus Criador',Cyberse:'Ciberso',Dinosaur:'Dinossauro','Divine-Beast':'Besta Divina',
 Dragon:'Dragão',Equip:'Equipamento',Fairy:'Fada',Field:'Campo',Fiend:'Demônio',Fish:'Peixe',
 Illusion:'Ilusão',Insect:'Inseto',Machine:'Máquina',Normal:'Normal',Plant:'Planta',Psychic:'Psíquico',
 Pyro:'Piro','Quick-Play':'Rápida',Reptile:'Réptil',Ritual:'Ritual',Rock:'Rocha','Sea Serpent':'Serpente Marinha',
 Spellcaster:'Mago',Thunder:'Trovão',Warrior:'Guerreiro','Winged Beast':'Besta Alada',Wyrm:'Wyrm',Zombie:'Zumbi'
};
export const typeLabel=(value,lang)=>lang==='pt' ? types[value] || value : value;
export const raceLabel=(value,lang)=>lang==='pt' ? races[value] || value : value;
