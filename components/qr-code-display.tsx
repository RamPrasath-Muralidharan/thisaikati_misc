"use client"

import { useEffect, useRef } from "react"

interface QRCodeDisplayProps {
  upiId: string
  payeeName: string
  amount: string
  transactionNote: string
}

export function QRCodeDisplay({ upiId, payeeName, amount, transactionNote }: QRCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const generateQR = async () => {
      const QRCode = (await import("qrcode")).default
      const canvas = canvasRef.current
      if (!canvas) return

      // Generate UPI payment URL
      const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${amount}&tn=${encodeURIComponent(transactionNote)}&cu=INR`

      await QRCode.toCanvas(canvas, upiUrl, {
        width: 200,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      })
    }

    generateQR()
  }, [upiId, payeeName, amount, transactionNote])

  return (
    <div className="p-4 bg-white rounded-lg shadow-sm border">
      <canvas ref={canvasRef} className="mx-auto" />
    </div>
  )
}
