import { build } from 'astro';
import { GA4_DIR, GA4_ID, INVALID_GA4_DIR, INVALID_GA4_ID } from './constants.mjs';

// Keep the simulated Google tag out of the Pages artifact, including on machines with a local .env.
process.env.PUBLIC_GA_MEASUREMENT_ID = '';
await build({});

process.env.PUBLIC_GA_MEASUREMENT_ID = GA4_ID;
await build({ outDir: './' + GA4_DIR });

process.env.PUBLIC_GA_MEASUREMENT_ID = INVALID_GA4_ID;
await build({ outDir: './' + INVALID_GA4_DIR });
