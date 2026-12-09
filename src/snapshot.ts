import order from './order.json'
export { order }

function side(
  p: typeof order.poster,
  spread: number,
  role: 'BUYER' | 'SELLER',
) {
  return {
    payCurrency: p.payCurrency,
    receiveCurrency: p.receiveCurrency,
    chargeAmount: p.payMinor,
    exchangeAmount: p.payMinor,
    receiveAmount: p.receiveMinor,
    applicationFeeAmount: spread,
    transferAmount: p.payMinor - spread,
    stripeFeeEstimate: order.processingUsdMinor,
    payoutFeeEstimate: 0,
    feeAllocation: {
      role,
      chargedProcessingFee: 0,
      deductedProcessingFee: 0,
      chargedPayoutFee: 0,
      deductedPayoutFee: 0,
    },
  }
}
export const pricing = {
  model: 'BUYER_FX_SELLER_FEES_V3',
  spreadBps: order.spreadBps,
  poster: side(order.poster, order.spreadCadMinor, 'BUYER'),
  accepter: side(order.accepter, 0, 'SELLER'),
}
export type TradePricing = typeof pricing
export type TradePricingSide = typeof pricing.poster
export const posterForm = {
  buyCurrency: order.poster.receiveCurrency,
  sellCurrency: order.poster.payCurrency,
  sellAmount: (order.accepter.receiveMinor / 100).toFixed(2),
  requestedRate: order.rate,
  paymentCardId: '',
  depositAccountId: '',
}
export const post = {
  id: order.id,
  primaryCurrency: posterForm.buyCurrency,
  secondaryCurrency: posterForm.sellCurrency,
  amount: order.poster.receiveMinor,
  rate: order.rate,
  pricing,
}
export type DemoPost = typeof post
