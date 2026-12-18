import type { CategoryResponse } from '@nestly/shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { ChevronLeftIcon } from '../../../shared/ui/icons';
import { PageTitle } from '../../../shared/ui/PageTitle';
import { CategoryList } from '../components/CategoryList';
import { EditCategorySheet } from '../components/EditCategorySheet';
import { NewCategoryForm } from '../components/NewCategoryForm';
import { useCategories } from '../hooks/useCategories';

export function CategoriesPage() {
  const { data: categories = [], isPending, isError } = useCategories();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = categories.find((category) => category.id === selectedId);
  const active = categories.filter((category) => !category.archived);
  const archived = categories.filter((category) => category.archived);
  const select = (category: CategoryResponse) => setSelectedId(category.id);

  return (
    <>
      <BackToSettings />
      <PageTitle>Categorias</PageTitle>
      {isPending && <p className="text-sm text-muted">Carregando…</p>}
      {isError && <p className="text-sm text-danger">Não foi possível carregar as categorias.</p>}
      {active.length > 0 && (
        <CategoryList label="Categorias ativas" categories={active} onSelect={select} />
      )}
      <NewCategoryForm />
      {archived.length > 0 && (
        <section className="flex flex-col gap-1.5">
          <h2 className="text-xs font-semibold tracking-wider text-muted uppercase">Arquivadas</h2>
          <CategoryList label="Categorias arquivadas" categories={archived} onSelect={select} />
        </section>
      )}
      {selected && (
        <EditCategorySheet
          key={selected.id}
          category={selected}
          onClose={() => setSelectedId(null)}
        />
      )}
    </>
  );
}

function BackToSettings() {
  return (
    <Link
      to="/settings"
      className="-mb-3 flex min-h-8 items-center gap-0.5 self-start text-sm font-semibold text-primary"
    >
      <ChevronLeftIcon />
      Ajustes
    </Link>
  );
}
