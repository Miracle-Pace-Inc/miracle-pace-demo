import { useTranslation } from 'react-i18next'

export function PaymentModeNotice({ isMock }: { isMock: boolean }) {
  const { t } = useTranslation()
  return (
    <p
      role="status"
      className="rounded-md border border-(--mp-border) bg-(--mp-bg-muted) p-3 text-sm text-(--mp-text-heading)"
    >
      {t(isMock ? 'payment.mode.mock' : 'payment.mode.disabled')}
    </p>
  )
}
