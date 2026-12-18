export interface DefaultCategory {
  name: string;
  color: string;
}

export const DEFAULT_CATEGORIES: readonly DefaultCategory[] = [
  { name: 'Mercado', color: '#2A5F96' },
  { name: 'Restaurantes', color: '#A4541A' },
  { name: 'Transporte', color: '#5B4B98' },
  { name: 'Moradia', color: '#0F5E54' },
  { name: 'Contas da casa', color: '#4D6B1F' },
  { name: 'Saúde', color: '#B23A48' },
  { name: 'Lazer', color: '#B8417A' },
  { name: 'Compras', color: '#7A5F17' },
  { name: 'Assinaturas', color: '#1F6F8B' },
  { name: 'Educação', color: '#6B4E2E' },
  { name: 'Outros', color: '#5E6863' },
];
