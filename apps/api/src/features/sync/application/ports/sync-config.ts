export const SYNC_CONFIG = Symbol('SyncConfig');

export interface ConfiguredItem {
  itemId: string;
  /** Overrides the Pluggy connector name, which Meu Pluggy items report as "MeuPluggy". */
  institution: string | null;
}

export interface SyncConfig {
  items: readonly ConfiguredItem[];
}
