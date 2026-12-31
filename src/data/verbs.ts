import type { ReactionKind } from './reactions';

export const verbs: Record<ReactionKind, string> = {
  dent: 'Hit it', chips: 'Strike it', sparks: 'Grind it', flame: 'Burn it', water: 'Add water', discharge: 'Switch it on',
  ripple: 'Tap it', vapour: 'Stir it', magnet: 'Hold a magnet', decay: 'Wait for it',
};
