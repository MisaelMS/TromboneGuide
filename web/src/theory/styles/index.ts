// Conteúdo inicial da teoria por estilo. Também é a carga inicial do banco
// (server/src/seed.ts lê daqui).

import type { StyleTheory } from '../types';
import { blues } from './blues';
import { forro } from './forro';
import { gospel } from './gospel';
import { jazz } from './jazz';
import { samba } from './samba';

export const LOCAL_STYLES: StyleTheory[] = [gospel, samba, forro, blues, jazz];
