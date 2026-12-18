import { Card } from '../../../shared/ui/Card';
import { useActiveCategoryCount } from '../../categories/hooks/useActiveCategoryCount';
import { SettingsLinkRow } from './SettingsLinkRow';

export function RegistrySection() {
  const activeCategoryCount = useActiveCategoryCount();

  return (
    <section className="flex flex-col gap-1.5" aria-labelledby="registry-title">
      <h2 id="registry-title" className="text-xs font-semibold tracking-wider text-muted uppercase">
        Cadastros
      </h2>
      <Card>
        <ul>
          <SettingsLinkRow
            to="/settings/categories"
            label="Categorias"
            count={activeCategoryCount}
          />
          <SettingsLinkRow to="/settings/recurring" label="Despesas recorrentes" />
        </ul>
      </Card>
    </section>
  );
}
