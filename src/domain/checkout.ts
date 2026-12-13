import type { Customer, DeliveryMethod } from './types';

export interface CheckoutFormValues {
  name: string;
  email: string;
  phone: string;
  delivery: DeliveryMethod;
  city: string;
  address: string;
  comment: string;
}

export type CheckoutField = keyof CheckoutFormValues;

export type CheckoutErrors = Partial<Record<CheckoutField, string>>;

export interface CheckoutValidation {
  errors: CheckoutErrors;
  customer: Customer | null;
}

export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 60;
export const COMMENT_MAX_LENGTH = 300;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_PATTERN = /^[+\d()\s-]+$/;

export function createEmptyCheckoutForm(): CheckoutFormValues {
  return {
    name: '',
    email: '',
    phone: '',
    delivery: 'pickup',
    city: '',
    address: '',
    comment: '',
  };
}

export function normalizePhone(rawPhone: string): string | null {
  const phone = rawPhone.trim();

  if (phone === '' || !PHONE_ALLOWED_PATTERN.test(phone)) {
    return null;
  }

  const digits = phone.replace(/\D/g, '');
  let nationalNumber = digits;

  if (digits.length === 11) {
    if (!digits.startsWith('7') && !digits.startsWith('8')) {
      return null;
    }

    nationalNumber = digits.slice(1);
  }

  if (nationalNumber.length !== 10) {
    return null;
  }

  return `+7${nationalNumber}`;
}

export function validateCheckout(
  values: CheckoutFormValues,
): CheckoutValidation {
  const errors: CheckoutErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const city = values.city.trim();
  const address = values.address.trim();
  const comment = values.comment.trim();
  const phone = normalizePhone(values.phone);

  if (name.length < NAME_MIN_LENGTH) {
    errors.name = `Укажите имя (не короче ${NAME_MIN_LENGTH} символов)`;
  } else if (name.length > NAME_MAX_LENGTH) {
    errors.name = `Имя должно быть не длиннее ${NAME_MAX_LENGTH} символов`;
  }

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Укажите почту в формате name@example.ru';
  }

  if (phone === null) {
    errors.phone = 'Укажите российский номер, например +7 (999) 123-45-67';
  }

  if (values.delivery === 'delivery') {
    if (city === '') {
      errors.city = 'Укажите город доставки';
    } else if (city.length > 100) {
      errors.city = 'Название города должно быть не длиннее 100 символов';
    }

    if (address === '') {
      errors.address = 'Укажите адрес доставки';
    } else if (address.length > 200) {
      errors.address = 'Адрес должен быть не длиннее 200 символов';
    }
  }

  if (comment.length > COMMENT_MAX_LENGTH) {
    errors.comment = `Комментарий должен быть не длиннее ${COMMENT_MAX_LENGTH} символов`;
  }

  if (Object.keys(errors).length > 0 || phone === null) {
    return { errors, customer: null };
  }

  const customer: Customer = {
    name,
    email,
    phone,
    delivery: values.delivery,
  };

  if (values.delivery === 'delivery') {
    customer.city = city;
    customer.address = address;
  }

  if (comment !== '') {
    customer.comment = comment;
  }

  return { errors, customer };
}
