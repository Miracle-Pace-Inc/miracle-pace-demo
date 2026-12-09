export interface Country {
  name: string
  code: string
  flag: string
  areaCode: string
  currencyName: string
  currencyCode: string
}

export const countries: Country[] = [
  {
    name: 'United States',
    code: 'US',
    flag: './flags/us.png',
    areaCode: '1',
    currencyName: 'United States Dollar',
    currencyCode: 'USD',
  },
  {
    name: 'Canada',
    code: 'CA',
    flag: './flags/ca.png',
    areaCode: '1',
    currencyName: 'Canadian Dollar',
    currencyCode: 'CAD',
  },
]

export function getCountryByCurrency(
  currencyCode: string,
): Country | undefined {
  return countries.find((c) => c.currencyCode === currencyCode)
}
