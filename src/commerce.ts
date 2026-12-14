import { business, type Product, type Variant } from './catalog';

const currency = new Intl.NumberFormat(business.locale, { style: 'currency', currency: business.currency });
const hasPrice = (price: number | null): price is number => price !== null && Number.isFinite(price) && price > 0;

export const validPrice = (variant: Variant) => hasPrice(variant.price);
export const purchasable = (product: Product, variant: Variant) =>
  product.active && product.variants.includes(variant) && variant.available && validPrice(variant);
export const money = (price: number | null) => hasPrice(price) ? currency.format(price) : 'Consultar precio';
export const validPlayerId = (id: string) => /^\d{6,15}$/.test(id.trim());
export const validPhone = (phone: string) => /^[1-9]\d{7,14}$/.test(phone);

function selectionLines(product: Product, variant: Variant) {
  const gaming = product.category === 'gaming';
  return [
    `${gaming ? 'Juego' : 'Servicio'}: ${product.name}`,
    `${gaming ? 'Paquete' : 'Plan'}: ${variant.name}`,
    variant.duration ? `Duración: ${variant.duration} mes(es)` : null,
    validPrice(variant) ? `Precio: ${money(variant.price)}` : null,
  ];
}

export function orderMessage(product: Product, variant: Variant, playerId = '') {
  if (!purchasable(product, variant)) throw new Error('La opción no está disponible o no tiene precio válido.');
  const gaming = product.category === 'gaming';
  if (gaming && !validPlayerId(playerId)) throw new Error('Introduce un ID de jugador de 6 a 15 dígitos.');

  return [
    gaming ? 'Hola, quiero solicitar una recarga.' : 'Hola, quiero contratar un servicio.',
    ...selectionLines(product, variant),
    gaming ? `ID de jugador: ${playerId.trim()}` : null,
    'Quisiera confirmar la disponibilidad y continuar con la solicitud.',
  ].filter(Boolean).join('\n\n');
}

export function inquiryMessage(product: Product, variant: Variant) {
  if (!product.active || !product.variants.includes(variant)) return null;

  return [
    'Hola, quisiera información sobre esta opción de Ipey.',
    ...selectionLines(product, variant),
    validPrice(variant) ? '¿Podrían confirmar la disponibilidad?' : '¿Podrían indicarme el precio y la disponibilidad?',
  ].filter(Boolean).join('\n\n');
}

export function whatsappUrl(message = '', phone = business.whatsapp) {
  if (!validPhone(phone)) return null;
  const url = new URL(`https://wa.me/${phone}`);
  if (message) url.searchParams.set('text', message);
  return url.href;
}

export function promotionalVariants(product: Product) {
  return product.offer ? product.variants.filter(variant =>
    purchasable(product, variant) &&
    variant.previousPrice !== undefined &&
    Number.isFinite(variant.previousPrice) &&
    variant.previousPrice > variant.price!
  ) : [];
}

export function promotion(product: Product) {
  return promotionalVariants(product).length > 0;
}
