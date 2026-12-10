import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { href, tr } from './navigation'
import { setOrderCompleted } from './order-session'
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
  const [saveError, setSaveError] = useState(false)
  return (
    <>
      <Home showOrders />
      <AlertDialog
        open
        onOpenChange={(v) => {
          if (!v) location.assign(href('offers'))
        }}
      >
        <AlertDialogContent className="max-h-[94dvh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('buy.post.label')} · {order.id}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {tr(
                'You are accepting the poster’s USD/CAD offer.',
                '您正在以接单方身份确认挂单方的报价。',
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-4">
            <PricingReceipt pricing={pricing} side={pricing.accepter} />
            <PaymentModeNotice isMock />
            {saveError && (
              <p role="alert" className="text-sm text-destructive">
                {tr(
                  'The purchase could not be saved in this tab. Allow session storage and try again.',
                  '当前标签页无法保存成交状态。请允许浏览器使用会话存储后重试。',
                )}
              </p>
            )}
          </div>
          <AlertDialogFooter>
            <Button
              className="bg-(--mp-success) text-white hover:bg-(--mp-success-darker)"
              onClick={() => setSaveError(!setOrderCompleted(true))}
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
    </>
  )
}
