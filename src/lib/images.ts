import type { Service } from '../i18n/routes';

export const landscape = {
  name: 'observatorio',
  source: '/observatorio.webp',
  widths: [720, 960, 1440, 1774],
};

export function illustration(service: Service) {
  return {
    name: service,
    source: `/servicos/${service}.webp`,
    widths: [96, 192, 288],
  };
}

export function srcset(image: typeof landscape) {
  return image.widths.map(width => `/imagens/${image.name}-${width}.webp ${width}w`).join(', ');
}

export function illustrationProps(service: Service) {
  const image = illustration(service);
  return { src: image.source, srcset: `${srcset(image)}, ${image.source} 350w`, width: 350, height: 350 };
}
