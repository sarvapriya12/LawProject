import { randomInt, randomUUID } from 'crypto'
import { NextResponse } from 'next/server'

const OTP_TTL_MS = 5 * 60 * 1000

function getStore() {
  if (!globalThis.__unilawMockOtpStore) {
    globalThis.__unilawMockOtpStore = new Map()
  }
  return globalThis.__unilawMockOtpStore
}

function normalizePhone(value = '') {
  const digits = String(value).replace(/\D/g, '')
  if (digits.length === 10) return `+91${digits}`
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`
  if (digits.length === 13 && String(value).startsWith('+')) return `+${digits}`
  return null
}

function sendOtp({ phone }) {
  const normalizedPhone = normalizePhone(phone)
  if (!normalizedPhone) {
    return { error: 'Phone number must be a valid Indian mobile number.' }
  }

  const otp = String(randomInt(100000, 1000000))
  const sessionId = randomUUID()

  const store = getStore()
  store.set(sessionId, {
    phone: normalizedPhone,
    otp,
    expiresAt: Date.now() + OTP_TTL_MS,
  })

  return {
    success: true,
    sessionId,
    phone: normalizedPhone,
    expiresInSeconds: OTP_TTL_MS / 1000,
    // Dev-only visibility so UI can complete OTP flow until real SMS integration.
    devOtp: process.env.NODE_ENV === 'production' ? undefined : otp,
  }
}

function verifyOtp({ sessionId, phone, otp }) {
  const store = getStore()
  const record = store.get(sessionId)

  if (!record) {
    return { error: 'OTP session not found. Please request a new OTP.' }
  }

  if (Date.now() > record.expiresAt) {
    store.delete(sessionId)
    return { error: 'OTP expired. Please request a new OTP.' }
  }

  const normalizedPhone = normalizePhone(phone)
  if (!normalizedPhone || normalizedPhone !== record.phone) {
    return { error: 'Phone number does not match this OTP session.' }
  }

  if (String(otp) !== record.otp) {
    return { error: 'Incorrect OTP. Please try again.' }
  }

  store.delete(sessionId)
  return { success: true, verified: true, phone: normalizedPhone }
}

export async function POST(req) {
  try {
    const { action, phone, sessionId, otp } = await req.json()

    if (action === 'send') {
      const result = sendOtp({ phone })
      if (result.error) {
        return NextResponse.json({ error: result.error }, { status: 400 })
      }
      return NextResponse.json(result)
    }

    if (action === 'verify') {
      const result = verifyOtp({ sessionId, phone, otp })
      if (result.error) {
        return NextResponse.json({ error: result.error }, { status: 400 })
      }
      return NextResponse.json(result)
    }

    return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ error: error.message || 'OTP operation failed.' }, { status: 500 })
  }
}
