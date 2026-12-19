import { CATEGORY_NAME_MAX_LENGTH } from '@nestly/shared';
import { ConflictError, DomainError, NotFoundError } from '../../../shared/domain/domain-error';

export class InvalidCategoryNameError extends DomainError {
  constructor() {
    super(`Category name must have between 1 and ${CATEGORY_NAME_MAX_LENGTH} characters`);
  }
}

export class InvalidCategoryColorError extends DomainError {
  constructor(color: string) {
    super(`Category color must be a #RRGGBB hex value, received "${color}"`);
  }
}

export class CategoryNotFoundError extends NotFoundError {
  constructor(id: string) {
    super(`Category ${id} was not found`);
  }
}

export class CategoryNameAlreadyExistsError extends ConflictError {
  constructor(name: string) {
    super(`A category named "${name}" already exists`);
  }
}

export class InactiveCategoryError extends DomainError {
  constructor(categoryId: string) {
    super(`Category ${categoryId} does not exist or is archived`);
  }
}
