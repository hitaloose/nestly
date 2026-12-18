import { CategoryColor } from './category-color';
import { CategoryName } from './category-name';

export interface NewCategoryProps {
  id: string;
  name: CategoryName;
  color: CategoryColor;
}

export interface CategoryProps extends NewCategoryProps {
  archivedAt: Date | null;
}

export class Category {
  readonly id: string;
  private currentName: CategoryName;
  private currentColor: CategoryColor;
  private archivedMoment: Date | null;

  private constructor(props: CategoryProps) {
    this.id = props.id;
    this.currentName = props.name;
    this.currentColor = props.color;
    this.archivedMoment = props.archivedAt;
  }

  static create(props: NewCategoryProps): Category {
    return new Category({ ...props, archivedAt: null });
  }

  static restore(props: CategoryProps): Category {
    return new Category(props);
  }

  get name(): CategoryName {
    return this.currentName;
  }

  get color(): CategoryColor {
    return this.currentColor;
  }

  get archivedAt(): Date | null {
    return this.archivedMoment;
  }

  get isArchived(): boolean {
    return this.archivedMoment !== null;
  }

  rename(name: CategoryName): void {
    this.currentName = name;
  }

  changeColor(color: CategoryColor): void {
    this.currentColor = color;
  }

  archive(now: Date): void {
    if (this.isArchived) {
      return;
    }
    this.archivedMoment = new Date(now);
  }

  unarchive(): void {
    this.archivedMoment = null;
  }
}
