import { Page } from '../../../shared/ui/Page';
import { ConnectionsSection } from '../components/ConnectionsSection';
import { RegistrySection } from '../components/RegistrySection';
import { TelegramSection } from '../components/TelegramSection';

export function SettingsPage() {
  return (
    <Page title="Ajustes">
      <RegistrySection />
      <ConnectionsSection />
      <TelegramSection />
    </Page>
  );
}
