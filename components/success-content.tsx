"use client"

import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2 } from "lucide-react"
import { QRCodeDisplay } from "@/components/qr-code-display"

export function SuccessContent() {
  const searchParams = useSearchParams()
  const subscriptionId = searchParams.get("id")

  // UPI payment details - update these with your actual UPI details
  const upiId = "tklnarayanan-1@oksbi"
  const payeeName = "Thisaikatti Thirukannapuran Brothers"
  const amount = "2500"
  const transactionNote = `Subscription-${subscriptionId?.slice(0, 8) || "payment"}`

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="h-10 w-10 text-green-600" />
        </div>
        <CardTitle className="text-2xl text-green-600">Subscription Successful!</CardTitle>
        <CardDescription>
          Your subscription has been recorded. Please complete the payment using the QR code below.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="p-4 rounded-md bg-muted text-center">
          <p className="text-sm text-muted-foreground mb-1">Amount to Pay</p>
          <p className="text-3xl font-bold text-foreground">Rs. 2500.00</p>
        </div>

        <div className="flex flex-col items-center gap-4">
          <p className="text-sm text-muted-foreground">Scan QR Code to Pay via UPI</p>
          <QRCodeDisplay
            upiId={upiId}
            payeeName={payeeName}
            amount={amount}
            transactionNote={transactionNote}
          />
          <p className="text-xs text-muted-foreground text-center">
            UPI ID: <span className="font-mono">{upiId}</span>
          </p>
        </div>

        {subscriptionId && (
          <div className="p-3 rounded-md bg-muted">
            <p className="text-xs text-muted-foreground text-center">
              Reference ID: <span className="font-mono">{subscriptionId}</span>
            </p>
          </div>
        )}

        <Button asChild variant="outline" className="w-full">
          <Link href="/form">Back to Thithi Form</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
