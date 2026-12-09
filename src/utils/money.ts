import Decimal from 'decimal.js'

const DEFAULT_MONEY_SCALE = 2
const DEFAULT_RATE_SCALE = 8

Decimal.set({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
})

type DecimalValue = Decimal.Value | undefined | null

function toDecimal(value: DecimalValue) {
  if (value === undefined || value === null || value === '') {
    return new Decimal(0)
  }

  return new Decimal(value)
}

export function sanitizeMoneyInput(value: string, scale = DEFAULT_MONEY_SCALE) {
  const cleaned = value.replace(/[^\d.]/g, '')
  const [whole = '', ...fractionParts] = cleaned.split('.')
  const fraction = fractionParts.join('')

  if (fractionParts.length === 0) {
    return whole
  }

  return `${whole}.${fraction.slice(0, scale)}`
}

export function isPositiveDecimal(value: string) {
  if (!/^\d+(\.\d+)?$/.test(value)) {
    return false
  }

  return toDecimal(value).greaterThan(0)
}

export function exceedsPercentageDeviation(
  value: DecimalValue,
  reference: DecimalValue,
  maximumPercent: DecimalValue,
) {
  const referenceValue = toDecimal(reference)
  if (!referenceValue.greaterThan(0)) return false

  return toDecimal(value)
    .minus(referenceValue)
    .abs()
    .dividedBy(referenceValue)
    .times(100)
    .greaterThan(toDecimal(maximumPercent))
}

export function formatDecimal(
  value: DecimalValue,
  scale = DEFAULT_MONEY_SCALE,
) {
  return toDecimal(value).toFixed(scale)
}

export function addDecimal(
  left: DecimalValue,
  right: DecimalValue,
  scale = DEFAULT_MONEY_SCALE,
) {
  return toDecimal(left).plus(toDecimal(right)).toFixed(scale)
}

export function multiplyDecimal(
  left: DecimalValue,
  right: DecimalValue,
  scale = DEFAULT_MONEY_SCALE,
) {
  return toDecimal(left).times(toDecimal(right)).toFixed(scale)
}

export function divideDecimal(
  numerator: DecimalValue,
  denominator: DecimalValue,
  scale = DEFAULT_RATE_SCALE,
) {
  const divisor = toDecimal(denominator)
  if (divisor.isZero()) {
    return ''
  }

  return toDecimal(numerator).dividedBy(divisor).toFixed(scale)
}

export function decimalStringToMinorUnit(
  value: string,
  scale = DEFAULT_MONEY_SCALE,
) {
  return toDecimal(value).times(new Decimal(10).pow(scale)).toDecimalPlaces(0)
}

export function minorUnitToDecimalString(
  value: DecimalValue,
  scale = DEFAULT_MONEY_SCALE,
) {
  return toDecimal(value).dividedBy(new Decimal(10).pow(scale)).toFixed(scale)
}

export function decimalToApiNumber(value: string, scale?: number) {
  const decimal = toDecimal(value)

  // Backend currently expects JS number / Java Double or Long at API boundaries.
  // Keep that lossy conversion here so currency code avoids float math elsewhere.
  return scale === undefined
    ? decimal.toNumber()
    : Number(decimal.toFixed(scale))
}
