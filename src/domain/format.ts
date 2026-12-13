import type { DeliveryMethod } from './types';

const rubleFormatter = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatRubles(value: number): string {
  return `${rubleFormatter.format(value).replace(/\u00A0/g, ' ')} ₽`;
}

export function formatRating(value: number): string {
  return value.toFixed(1);
}

export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return 'Дата не указана';
  }

  return dateFormatter.format(date);
}

export function formatDelivery(method: DeliveryMethod): string {
  return method === 'pickup' ? 'Самовывоз' : 'Доставка';
}

export function pluralizePositions(count: number): string {
  const lastTwo = count % 100;
  const lastOne = count % 10;

  if (lastTwo >= 11 && lastTwo <= 14) {
    return 'позиций';
  }

  if (lastOne === 1) {
    return 'позиция';
  }

  if (lastOne >= 2 && lastOne <= 4) {
    return 'позиции';
  }

  return 'позиций';
}
