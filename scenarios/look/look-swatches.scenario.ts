// Every pencil pattern on a sample block (scenarios/look/fixtures/swatches.gen.ts),
// in PATTERN order: front row none … marble, middle row sand … leaves, back
// row bark … planksAcross, plus a dedicated storefront letter sample to the north.
//
//   npm run shots -- look-swatches

import { scenario } from '@/scenario';
import './fixtures';
import { SWATCH_SEED } from './fixtures/swatches.gen';

export default scenario({
  name: 'look-swatches',
  seed: SWATCH_SEED,
  about: 'One sample block per pencil pattern, for the art guide.',
  build() {},
  cameras: [
    { name: 'all', yaw: 30, pitch: 36, zoom: 3.1, target: [25.2, 1.5, 21.4] },
    { name: 'row1', yaw: 30, pitch: 36, zoom: 3.7, target: [24.6, 1.5, 24.6] },
    { name: 'row2', yaw: 30, pitch: 36, zoom: 3.7, target: [24.6, 1.5, 22.1] },
    { name: 'row3', yaw: 30, pitch: 36, zoom: 3.7, target: [24.6, 1.5, 19.6] },
    { name: 'night', yaw: 30, pitch: 36, zoom: 3.1, target: [25.2, 1.5, 21.4], time: 'night' },
    { name: 'storefront-day', yaw: 25, pitch: 27, zoom: 17, target: [13.75, 1.20, 17.2] },
    { name: 'storefront-night', yaw: 25, pitch: 27, zoom: 17, target: [13.75, 1.20, 17.2], time: 'night' },
  ],
});
