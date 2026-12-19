export interface CategorizeTransactionRequest {
  categoryId: string;
  /** Creates or updates the merchant rule so future purchases there get this category. */
  rememberMerchant: boolean;
}

export interface ClassificationRunResponse {
  classified: number;
  needsReview: number;
  failed: number;
}

export interface LearnedMerchantCountResponse {
  categoryId: string;
  count: number;
}

export type LearnedMerchantCountsResponse = LearnedMerchantCountResponse[];
