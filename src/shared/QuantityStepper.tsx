interface QuantityStepperProps {
  value: number;
  label: string;
  min?: number;
  max?: number;
  disableIncrease?: boolean;
  onChange: (value: number) => void;
}

export function QuantityStepper({
  value,
  label,
  min = 1,
  max = 10,
  disableIncrease = false,
  onChange,
}: QuantityStepperProps) {
  return (
    <div className="quantity" role="group" aria-label={`Количество: ${label}`}>
      <button
        type="button"
        className="quantity__button"
        aria-label={`Уменьшить количество: ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <span className="quantity__value" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="quantity__button"
        aria-label={`Увеличить количество: ${label}`}
        disabled={value >= max || disableIncrease}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
