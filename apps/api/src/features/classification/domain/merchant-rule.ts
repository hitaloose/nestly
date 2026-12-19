export interface MerchantRuleProps {
  id: string;
  merchantKey: string;
  categoryId: string;
}

/** A category the user taught for a merchant, applied before asking the classifier. */
export class MerchantRule {
  readonly id: string;
  readonly merchantKey: string;
  private currentCategoryId: string;

  private constructor(props: MerchantRuleProps) {
    this.id = props.id;
    this.merchantKey = props.merchantKey;
    this.currentCategoryId = props.categoryId;
  }

  static create(props: MerchantRuleProps): MerchantRule {
    return new MerchantRule(props);
  }

  static restore(props: MerchantRuleProps): MerchantRule {
    return new MerchantRule(props);
  }

  get categoryId(): string {
    return this.currentCategoryId;
  }

  reassignTo(categoryId: string): void {
    this.currentCategoryId = categoryId;
  }
}
