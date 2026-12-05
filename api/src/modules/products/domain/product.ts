import type { Audit } from './audit';
import type { Classification } from './classification';
import { UpcCode } from './upc-code';

export interface NewProductData {
  readonly upcCode: string;
  readonly upcDescription: string;
  readonly classification: Classification;
}

export interface ProductChanges {
  readonly upcCode: string;
  readonly upcDescription: string;
  readonly classification: Classification;
}

export interface ProductProps {
  readonly id: number | null;
  readonly sourceId: number | null;
  readonly upcCode: UpcCode;
  readonly upcDescription: string;
  readonly classification: Classification;
  readonly dateAdded: Date;
  readonly updatedDate: Date;
  readonly addedBy: string;
  readonly modifiedBy: string;
}

export class Product {
  private props: ProductProps;

  private constructor(props: ProductProps) {
    this.props = props;
  }

  static create(data: NewProductData, audit: Audit): Product {
    return new Product({
      id: null,
      sourceId: null,
      upcCode: UpcCode.create(data.upcCode),
      upcDescription: data.upcDescription.trim(),
      classification: data.classification,
      dateAdded: audit.at,
      updatedDate: audit.at,
      addedBy: audit.actor,
      modifiedBy: audit.actor,
    });
  }

  static restore(props: ProductProps): Product {
    return new Product(props);
  }

  update(changes: ProductChanges, audit: Audit): void {
    this.props = {
      ...this.props,
      upcCode: UpcCode.create(changes.upcCode),
      upcDescription: changes.upcDescription.trim(),
      classification: changes.classification,
      updatedDate: audit.at,
      modifiedBy: audit.actor,
    };
  }

  get id(): number | null {
    return this.props.id;
  }

  get sourceId(): number | null {
    return this.props.sourceId;
  }

  get upcCode(): UpcCode {
    return this.props.upcCode;
  }

  get upcDescription(): string {
    return this.props.upcDescription;
  }

  get classification(): Classification {
    return this.props.classification;
  }

  get dateAdded(): Date {
    return this.props.dateAdded;
  }

  get updatedDate(): Date {
    return this.props.updatedDate;
  }

  get addedBy(): string {
    return this.props.addedBy;
  }

  get modifiedBy(): string {
    return this.props.modifiedBy;
  }
}
