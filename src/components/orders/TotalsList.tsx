import { formatRubles } from '../../domain/format';
import type { CartTotals } from '../../domain/types';

export function TotalsList({ totals }: { totals: CartTotals }) {
  return (
    <dl className="totals">
      <div className="totals__row">
        <dt>Товаров, шт.</dt>
        <dd>{totals.units}</dd>
      </div>
      <div className="totals__row">
        <dt>Сумма без скидки</dt>
        <dd>{formatRubles(totals.subtotal)}</dd>
      </div>
      <div className="totals__row totals__row--discount">
        <dt>Скидка</dt>
        <dd>
          {totals.discount > 0
            ? `−${formatRubles(totals.discount)}`
            : formatRubles(0)}
        </dd>
      </div>
      <div className="totals__row totals__row--grand">
        <dt>К оплате</dt>
        <dd>{formatRubles(totals.total)}</dd>
      </div>
    </dl>
  );
}
