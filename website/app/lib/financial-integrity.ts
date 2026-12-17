export type RefundCandidate = {
  provider: string;
  currency: string;
  amountMinor: number;
  providerPaymentId: string;
};

export type PaymentRecord = {
  provider: string;
  currency: string;
  amountMinor: number;
  providerPaymentId: string;
  refundedMinor: number;
};

export function validateRefund(
  payment: PaymentRecord,
  refund: RefundCandidate
): string | null {
  if (!Number.isSafeInteger(refund.amountMinor) || refund.amountMinor < 0) {
    return "Refund amount must be a non-negative integer";
  }
  if (refund.provider !== payment.provider) {
    return "Refund provider must match payment provider";
  }
  if (refund.currency !== payment.currency) {
    return "Refund currency must match payment currency";
  }
  if (refund.providerPaymentId !== payment.providerPaymentId) {
    return "Refund provider payment ID must match payment";
  }
  if (payment.refundedMinor + refund.amountMinor > payment.amountMinor) {
    return "Cumulative successful refunds exceed payment amount";
  }
  return null;
}
