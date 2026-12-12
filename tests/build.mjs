import { build } from 'astro';

// Keep the simulated Google tag out of the Pages artifact, including on machines with a local .env.
process.env.PUBLIC_GA_MEASUREMENT_ID = '';
await build({});

process.env.PUBLIC_GA_MEASUREMENT_ID = 'G-0000000000';
await build({ outDir: './.astro/test-ga4' });

process.env.PUBLIC_GA_MEASUREMENT_ID = 'GTM-INVALID';
await build({ outDir: './.astro/test-invalid' });
