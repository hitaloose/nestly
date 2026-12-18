import { Category } from '../../domain/category';
import { CategoryColor } from '../../domain/category-color';
import { CategoryName } from '../../domain/category-name';
import { CategoryOrmEntity } from './category.orm-entity';

export function toCategory(entity: CategoryOrmEntity): Category {
  return Category.restore({
    id: entity.id,
    name: CategoryName.create(entity.name),
    color: CategoryColor.create(entity.color),
    archivedAt: entity.archivedAt,
  });
}

export function toCategoryOrmEntity(category: Category): CategoryOrmEntity {
  const entity = new CategoryOrmEntity();
  entity.id = category.id;
  entity.name = category.name.value;
  entity.normalizedName = category.name.normalized;
  entity.color = category.color.value;
  entity.archivedAt = category.archivedAt;
  return entity;
}
