import { NextResponse } from 'next/server'
import { verifyAadhaarWithProvider } from '@/lib/helpers/aadhaar'

export async function POST(req) {
  try {
    const { aadhaarNumber, fullName } = await req.json()

    if (!aadhaarNumber) {
      return NextResponse.json({ error: 'aadhaarNumber is required.' }, { status: 400 })
    }

    const result = await verifyAadhaarWithProvider({ aadhaarNumber, fullName })
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Aadhaar verification failed.' }, { status: 500 })
  }
}
