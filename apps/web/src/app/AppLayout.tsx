import { Outlet } from 'react-router';
import { BottomNav } from '../shared/ui/BottomNav';

export function AppLayout() {
  return (
    <>
      <main className="mx-auto flex max-w-md flex-col gap-4 px-5 pt-[max(env(safe-area-inset-top),24px)] pb-28">
        <Outlet />
      </main>
      <BottomNav />
    </>
  );
}
