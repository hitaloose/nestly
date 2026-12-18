import { Outlet } from 'react-router';
import { BottomNav } from '../shared/ui/BottomNav';

// A phone-width column filling the viewport: pages own the header and the scrolling body.
export function AppLayout() {
  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col bg-ground">
      <Outlet />
      <BottomNav />
    </div>
  );
}
