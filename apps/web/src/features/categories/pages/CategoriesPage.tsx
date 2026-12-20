import type { CategoryResponse } from '@nestly/shared';
import { useState } from 'react';
import { Page, type BackLink } from '../../../shared/ui/Page';
import { useBudgetLimits } from '../../budget/hooks/useBudgetLimits';
import { CategoryList } from '../components/CategoryList';
import { EditCategorySheet } from '../components/EditCategorySheet';
import { NewCategoryForm } from '../components/NewCategoryForm';
import { useCategories } from '../hooks/useCategories';
import { useLearnedMerchantCounts } from '../hooks/useLearnedMerchantCounts';

const BACK_TO_SETTINGS: BackLink = { to: '/settings', label: 'Ajustes' };

export function CategoriesPage() {
  const { data: categories = [], isPending, isError } = useCategories();
  const learnedMerchantCounts = useLearnedMerchantCounts();
  const limits = useBudgetLimits();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = categories.find((category) => category.id === selectedId);
  const active = categories.filter((category) => !category.archived);
  const archived = categories.filter((category) => category.archived);
  const select = (category: CategoryResponse) => setSelectedId(category.id);

  return (
    <Page title="Categorias" backTo={BACK_TO_SETTINGS}>
      {isPending && <p className="text-sm text-muted">Carregando…</p>}
      {isError && <p className="text-sm text-danger">Não foi possível carregar as categorias.</p>}
      {active.length > 0 && (
        <CategoryList
          label="Categorias ativas"
          categories={active}
          learnedMerchantCounts={learnedMerchantCounts}
          limits={limits}
          onSelect={select}
        />
      )}
      <NewCategoryForm />
      {archived.length > 0 && (
        <section className="flex flex-col gap-1.5">
          <h2 className="text-xs font-semibold tracking-wider text-muted uppercase">Arquivadas</h2>
          <CategoryList
            label="Categorias arquivadas"
            categories={archived}
            learnedMerchantCounts={learnedMerchantCounts}
            limits={limits}
            onSelect={select}
          />
        </section>
      )}
      {selected && (
        <EditCategorySheet
          key={selected.id}
          category={selected}
          limitCents={limits.get(selected.id) ?? null}
          onClose={() => setSelectedId(null)}
        />
      )}
    </Page>
  );
}
