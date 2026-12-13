import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  COMMENT_MAX_LENGTH,
  createEmptyCheckoutForm,
  validateCheckout,
  type CheckoutErrors,
  type CheckoutField,
  type CheckoutFormValues,
} from '../../domain/checkout';
import type { Customer } from '../../domain/types';

interface CheckoutFormProps {
  blocked: boolean;
  submitError: string | null;
  onSubmit: (customer: Customer) => void;
}

interface FieldErrorProps {
  id: string;
  message: string | undefined;
}

function FieldError({ id, message }: FieldErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <p className="field-error" id={id} role="alert">
      {message}
    </p>
  );
}

export function CheckoutForm({
  blocked,
  submitError,
  onSubmit,
}: CheckoutFormProps) {
  const [values, setValues] = useState<CheckoutFormValues>(
    createEmptyCheckoutForm,
  );
  const [submitted, setSubmitted] = useState(false);
  const validation = validateCheckout(values);
  const errors: CheckoutErrors = submitted ? validation.errors : {};
  const errorFor = (field: CheckoutField) => errors[field];

  const updateField = <Field extends CheckoutField>(
    field: Field,
    value: CheckoutFormValues[Field],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handleTextChange =
    (field: 'name' | 'email' | 'phone' | 'city' | 'address' | 'comment') =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      updateField(field, event.target.value);
    };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    if (blocked) {
      return;
    }

    const result = validateCheckout(values);

    if (result.customer !== null) {
      onSubmit(result.customer);
    }
  };

  const commentHint = 'До 300 символов';

  return (
    <form className="checkout-form" noValidate onSubmit={handleSubmit}>
      <section className="form-section" aria-labelledby="buyer-fields-title">
        <h2 className="form-section__title" id="buyer-fields-title">
          Данные покупателя
        </h2>
        <div className="form-grid">
          <div className="form-field form-field--full">
            <label htmlFor="checkout-name">
              Имя <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="checkout-name"
              className="text-input"
              type="text"
              autoComplete="name"
              maxLength={60}
              required
              aria-invalid={Boolean(errorFor('name'))}
              aria-describedby={
                errorFor('name') ? 'checkout-name-error' : undefined
              }
              value={values.name}
              onChange={handleTextChange('name')}
            />
            <FieldError
              id="checkout-name-error"
              message={errorFor('name')}
            />
          </div>

          <div className="form-field">
            <label htmlFor="checkout-email">
              Email <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="checkout-email"
              className="text-input"
              type="email"
              autoComplete="email"
              required
              aria-invalid={Boolean(errorFor('email'))}
              aria-describedby={
                errorFor('email') ? 'checkout-email-error' : undefined
              }
              value={values.email}
              onChange={handleTextChange('email')}
            />
            <FieldError
              id="checkout-email-error"
              message={errorFor('email')}
            />
          </div>

          <div className="form-field">
            <label htmlFor="checkout-phone">
              Телефон <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="checkout-phone"
              className="text-input"
              type="tel"
              autoComplete="tel"
              required
              placeholder="+7 (999) 123-45-67"
              aria-invalid={Boolean(errorFor('phone'))}
              aria-describedby={
                errorFor('phone') ? 'checkout-phone-error' : undefined
              }
              value={values.phone}
              onChange={handleTextChange('phone')}
            />
            <FieldError
              id="checkout-phone-error"
              message={errorFor('phone')}
            />
          </div>
        </div>
      </section>

      <fieldset className="form-section form-section--delivery">
        <legend className="form-section__title">Способ получения</legend>
        <div className="delivery-options">
          <label className="delivery-option">
            <input
              type="radio"
              name="delivery"
              value="pickup"
              checked={values.delivery === 'pickup'}
              onChange={() => updateField('delivery', 'pickup')}
            />
            <span>
              <strong>Самовывоз</strong>
              <small>Заберёте заказ в магазине на Полке</small>
            </span>
          </label>
          <label className="delivery-option">
            <input
              type="radio"
              name="delivery"
              value="delivery"
              checked={values.delivery === 'delivery'}
              onChange={() => updateField('delivery', 'delivery')}
            />
            <span>
              <strong>Доставка</strong>
              <small>Укажем адрес, по которому привезти книги</small>
            </span>
          </label>
        </div>

        {values.delivery === 'delivery' && (
          <div className="form-grid form-grid--delivery">
            <div className="form-field">
              <label htmlFor="checkout-city">
                Город <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="checkout-city"
                className="text-input"
                type="text"
                autoComplete="address-level2"
                required
                aria-invalid={Boolean(errorFor('city'))}
                aria-describedby={
                  errorFor('city') ? 'checkout-city-error' : undefined
                }
                value={values.city}
                onChange={handleTextChange('city')}
              />
              <FieldError
                id="checkout-city-error"
                message={errorFor('city')}
              />
            </div>

            <div className="form-field">
              <label htmlFor="checkout-address">
                Адрес <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="checkout-address"
                className="text-input"
                type="text"
                autoComplete="street-address"
                required
                aria-invalid={Boolean(errorFor('address'))}
                aria-describedby={
                  errorFor('address') ? 'checkout-address-error' : undefined
                }
                value={values.address}
                onChange={handleTextChange('address')}
              />
              <FieldError
                id="checkout-address-error"
                message={errorFor('address')}
              />
            </div>
          </div>
        )}
      </fieldset>

      <section className="form-section" aria-labelledby="comment-title">
        <h2 className="form-section__title" id="comment-title">
          Комментарий
        </h2>
        <div className="form-field">
          <label htmlFor="checkout-comment">Комментарий к заказу</label>
          <textarea
            id="checkout-comment"
            className="textarea-input"
            maxLength={COMMENT_MAX_LENGTH}
            aria-describedby={
              errorFor('comment')
                ? 'checkout-comment-hint checkout-comment-error'
                : 'checkout-comment-hint'
            }
            aria-invalid={Boolean(errorFor('comment'))}
            value={values.comment}
            onChange={handleTextChange('comment')}
          />
          <div className="field-meta">
            <span id="checkout-comment-hint">{commentHint}</span>
            <span>
              {values.comment.length} / {COMMENT_MAX_LENGTH}
            </span>
          </div>
          <FieldError
            id="checkout-comment-error"
            message={errorFor('comment')}
          />
        </div>
      </section>

      <div className="checkout-form__submit">
        {submitError && (
          <p className="form-error" role="alert">
            {submitError}
          </p>
        )}
        <button
          className="button button--primary button--wide"
          type="submit"
          disabled={blocked}
        >
          Подтвердить заказ
        </button>
        {blocked && (
          <p className="form-hint" id="checkout-blocked-hint">
            В корзине есть книга, которой нет в наличии. Вернитесь в корзину и
            удалите её, чтобы продолжить.
          </p>
        )}
        <p className="form-hint">
          Оплата не подключена: заказ сохранится только в этом браузере.
        </p>
      </div>
    </form>
  );
}
