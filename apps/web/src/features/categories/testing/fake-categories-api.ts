import type { CategoryResponse, LearnedMerchantCountsResponse } from '@nestly/shared';
import type { StubHandler, StubRequest, StubResponse } from '../../../test/stub-fetch';

const COLLECTION_PATH = '/api/categories';
const ITEM_PATH = /^\/api\/categories\/([^/]+)(?:\/(archive|unarchive))?$/;
const LEARNED_MERCHANTS_PATH = '/api/classification/learned-merchants';

interface CategoryInput {
  name?: string;
  color?: string;
}

// Mirrors the API rules the screens depend on: sorting, unique names and archiving.
export class FakeCategoriesApi {
  private categories: CategoryResponse[];
  private nextId = 1;
  learnedMerchantCounts: LearnedMerchantCountsResponse = [];

  constructor(categories: CategoryResponse[] = []) {
    this.categories = categories.map((category) => ({ ...category }));
  }

  readonly handle: StubHandler = (request) => {
    if (request.path === LEARNED_MERCHANTS_PATH) {
      return { status: 200, body: this.learnedMerchantCounts };
    }
    if (request.path === COLLECTION_PATH) {
      return request.method === 'POST' ? this.create(request) : this.list();
    }
    return this.handleItem(request);
  };

  private list(): StubResponse {
    const sorted = [...this.categories].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    return { status: 200, body: sorted };
  }

  private create(request: StubRequest): StubResponse {
    const input = request.body as Required<CategoryInput>;
    if (this.nameIsTaken(input.name)) {
      return conflict();
    }
    const category = {
      id: `new-${this.nextId++}`,
      name: input.name,
      color: input.color,
      archived: false,
    };
    this.categories.push(category);
    return { status: 201, body: category };
  }

  private handleItem(request: StubRequest): StubResponse {
    const [, id, action] = ITEM_PATH.exec(request.path) ?? [];
    const category = this.categories.find((candidate) => candidate.id === id);
    if (!category) {
      return { status: 404, body: { error: 'CategoryNotFoundError', message: 'not found' } };
    }
    if (action) {
      category.archived = action === 'archive';
      return { status: 200, body: category };
    }
    return this.update(category, request.body as CategoryInput);
  }

  private update(category: CategoryResponse, input: CategoryInput): StubResponse {
    if (input.name !== undefined && this.nameIsTaken(input.name, category.id)) {
      return conflict();
    }
    Object.assign(category, input);
    return { status: 200, body: category };
  }

  private nameIsTaken(name: string, ownerId?: string): boolean {
    const normalized = normalize(name);
    return this.categories.some(
      (category) => category.id !== ownerId && normalize(category.name) === normalized,
    );
  }
}

function normalize(name: string): string {
  return name
    .trim()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

function conflict(): StubResponse {
  return { status: 409, body: { error: 'CategoryNameAlreadyExistsError', message: 'exists' } };
}
