export const CATEGORY_NAME_MAX_LENGTH = 40;

export interface CategoryColor {
  hex: string;
  label: string;
}

// Same order as the default categories; every color keeps white text above 4.5:1 contrast.
export const CATEGORY_COLORS: readonly CategoryColor[] = [
  { hex: '#2A5F96', label: 'Azul' },
  { hex: '#A4541A', label: 'Laranja' },
  { hex: '#5B4B98', label: 'Roxo' },
  { hex: '#0F5E54', label: 'Verde-petróleo' },
  { hex: '#4D6B1F', label: 'Verde-oliva' },
  { hex: '#B23A48', label: 'Vermelho' },
  { hex: '#B8417A', label: 'Rosa' },
  { hex: '#7A5F17', label: 'Mostarda' },
  { hex: '#1F6F8B', label: 'Azul-petróleo' },
  { hex: '#6B4E2E', label: 'Marrom' },
  { hex: '#5E6863', label: 'Cinza' },
];

export interface CategoryResponse {
  id: string;
  name: string;
  color: string;
  archived: boolean;
}
