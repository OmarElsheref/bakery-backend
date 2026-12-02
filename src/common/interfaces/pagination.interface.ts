export interface PaginationMeta {
  readonly page: number;
  readonly limit: number;
  readonly totalItems: number;
  readonly totalPages: number;
  readonly hasNextPage: boolean;
  readonly hasPreviousPage: boolean;
  readonly nextPage: number | null;
  readonly previousPage: number | null;
}

export interface PaginationParams {
  readonly skip: number;
  readonly take: number;
}

export interface PaginationInput {
  readonly page: number;
  readonly limit: number;
  readonly totalItems: number;
}
