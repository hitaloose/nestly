import type { RouteObject } from 'react-router';
import { BudgetPage } from '../features/budget/pages/BudgetPage';
import { CategorySpendingPage } from '../features/budget/pages/CategorySpendingPage';
import { CategoriesPage } from '../features/categories/pages/CategoriesPage';
import { ForecastPage } from '../features/forecast/pages/ForecastPage';
import { MonthlyBillsPage } from '../features/recurring/pages/MonthlyBillsPage';
import { RecurringPage } from '../features/recurring/pages/RecurringPage';
import { SettingsPage } from '../features/settings/pages/SettingsPage';
import { TodayPage } from '../features/summary/pages/TodayPage';
import { TransactionsPage } from '../features/transactions/pages/TransactionsPage';
import { AppLayout } from './AppLayout';
import { NotFoundPage } from './NotFoundPage';

export const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <TodayPage /> },
      { path: 'transactions', element: <TransactionsPage /> },
      { path: 'transactions/bills', element: <MonthlyBillsPage /> },
      { path: 'budget', element: <BudgetPage /> },
      { path: 'budget/categories/:categoryId', element: <CategorySpendingPage /> },
      { path: 'budget/uncategorized', element: <CategorySpendingPage /> },
      { path: 'forecast', element: <ForecastPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'settings/recurring', element: <RecurringPage /> },
      { path: 'settings/categories', element: <CategoriesPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
