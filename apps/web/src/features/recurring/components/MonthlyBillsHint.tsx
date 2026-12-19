import { Link } from 'react-router';

export function MonthlyBillsHint() {
  return (
    <Link
      to="/transactions/bills"
      className="flex items-start gap-2.5 rounded-[14px] bg-primary-soft px-3.5 py-3 text-[13px] leading-snug"
    >
      <span>
        O valor real de cada mês é acertado em{' '}
        <b className="text-primary">Despesas › Contas do mês</b>. Aqui fica só o cadastro e a média.
      </span>
    </Link>
  );
}
