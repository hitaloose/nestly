import type { CategoryResponse } from '@nestly/shared';
import { httpClient } from '../../../shared/lib/http-client';

const CATEGORIES_PATH = '/categories';

export interface CategoryInput {
  name: string;
  color: string;
}

export function fetchCategories(): Promise<CategoryResponse[]> {
  return httpClient.get<CategoryResponse[]>(CATEGORIES_PATH);
}

export function createCategory(input: CategoryInput): Promise<CategoryResponse> {
  return httpClient.post<CategoryResponse>(CATEGORIES_PATH, input);
}

export function updateCategory(
  id: string,
  changes: Partial<CategoryInput>,
): Promise<CategoryResponse> {
  return httpClient.patch<CategoryResponse>(`${CATEGORIES_PATH}/${id}`, changes);
}

export function archiveCategory(id: string): Promise<CategoryResponse> {
  return httpClient.post<CategoryResponse>(`${CATEGORIES_PATH}/${id}/archive`);
}

export function unarchiveCategory(id: string): Promise<CategoryResponse> {
  return httpClient.post<CategoryResponse>(`${CATEGORIES_PATH}/${id}/unarchive`);
}
