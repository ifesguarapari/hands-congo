import casaca from './illustrations/casaca.svg';
import drums from './illustrations/tambores.svg';
import cuica from './illustrations/cuica.svg';
import whistle from './illustrations/apito.svg';
import shaker from './illustrations/chocalho.svg';
import triangle from './illustrations/triangulo.svg';
import pandeiro from './illustrations/pandeiro.svg';
import landscape from './illustrations/penha.svg';
import reisMagos from './illustrations/reis-magos.svg';
import antigaMatriz from './illustrations/antiga-matriz.svg';

export { landscape };
export { default as dancers } from './illustrations/roda-congo.svg?raw';
export const historicPlaces = [
  { name: 'Convento da Penha', city: 'Vila Velha', image: landscape },
  { name: 'Igreja dos Reis Magos', city: 'Nova Almeida · Serra', image: reisMagos },
  { name: 'Antiga Matriz', city: 'Guarapari', image: antigaMatriz }
];

const illustrations = [casaca, drums, cuica, whistle, shaker, triangle, pandeiro];
export const instrumentArt = index => illustrations[index];
