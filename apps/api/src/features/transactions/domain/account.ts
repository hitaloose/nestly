import { AccountKind } from '@nestly/shared';

export interface AccountProps {
  id: string;
  pluggyAccountId: string;
  institution: string;
  kind: AccountKind;
  name: string;
}

export interface AccountDetails {
  institution: string;
  name: string;
}

export class Account {
  readonly id: string;
  readonly pluggyAccountId: string;
  readonly kind: AccountKind;
  private currentInstitution: string;
  private currentName: string;

  private constructor(props: AccountProps) {
    this.id = props.id;
    this.pluggyAccountId = props.pluggyAccountId;
    this.kind = props.kind;
    this.currentInstitution = props.institution;
    this.currentName = props.name;
  }

  static create(props: AccountProps): Account {
    return new Account(props);
  }

  static restore(props: AccountProps): Account {
    return new Account(props);
  }

  get institution(): string {
    return this.currentInstitution;
  }

  get name(): string {
    return this.currentName;
  }

  updateDetails(details: AccountDetails): void {
    this.currentInstitution = details.institution;
    this.currentName = details.name;
  }
}
