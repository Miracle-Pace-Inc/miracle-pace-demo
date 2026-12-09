import { useTranslation } from 'react-i18next'
import { accepted, href } from './navigation'
import { order, pricing } from './snapshot'
import { Home } from './market'
import { PricingReceipt } from './original/pricing-receipt'
import { PaymentModeNotice } from './original/payment-mode-notice'
import { Button } from './ui/components/button'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/components/alert-dialog'
export function Quote() {
  const { t } = useTranslation()
  return (
    <>
      <Home showOrders completed={accepted} />
      {accepted ? (
        <div
          className="fixed right-4 bottom-4 z-20 max-w-[calc(100vw-2rem)] rounded-lg border bg-white p-4 text-sm shadow-lg"
          role="status"
        >
          <strong>
            {t('purchase.success.label')} · {order.id}
          </strong>
          <div className="mt-3">
            <Button asChild>
              <a href={href('settlement')}>{t('demo.settlement')}</a>
            </Button>
          </div>
        </div>
      ) : (
        <AlertDialog
          open
          onOpenChange={(v) => {
            if (!v) location.assign(href('offers'))
          }}
        >
          <AlertDialogContent className="max-h-[94dvh] overflow-y-auto">
            <AlertDialogHeader>
              <AlertDialogTitle>{t('buy.post.label')}</AlertDialogTitle>
              <AlertDialogDescription className="sr-only">
                {t('post.modal.description.label')} · {order.id}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-4">
              <PricingReceipt pricing={pricing} side={pricing.accepter} />
              <PaymentModeNotice isMock />
            </div>
            <AlertDialogFooter>
              <Button
                className="bg-(--mp-success) text-white hover:bg-(--mp-success-darker)"
                onClick={() => location.assign(href('quote', true))}
              >
                {t('confirm.purchase.label')}
              </Button>
              <Button
                variant="outline"
                onClick={() => location.assign(href('offers'))}
              >
                {t('close.label')}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  )
}
