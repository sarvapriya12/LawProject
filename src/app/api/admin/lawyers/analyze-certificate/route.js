import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { STORAGE_BUCKET } from '@/lib/constants'

const AI_SYSTEM = `You are a legal credential verification assistant.
You will receive lawyer metadata and extracted certificate text.
Assess if the document likely represents a valid law degree or legal enrollment proof.
Return STRICT JSON only with this shape:
{
  "verdict": "likely_valid" | "suspicious" | "insufficient_data",
  "confidence": number,
  "summary": string,
  "important_info": {
    "candidate_name": string | null,
    "degree_name": string | null,
    "institution": string | null,
    "registration_or_roll": string | null,
    "issue_or_pass_year": string | null
  },
  "red_flags": string[],
  "recommended_action": string
}`

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function extractPdfText(buffer) {
  const latin = buffer.toString('latin1')

  // Prefer text operands that appear in common PDF text draw instructions.
  const matches = [...latin.matchAll(/\(([^()]{2,})\)\s*Tj/g)]
  const textOps = matches
    .map((m) => m[1])
    .join(' ')
    .replace(/\\\(|\\\)|\\n|\\r|\\t/g, ' ')

  const fallback = latin
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/\s+/g, ' ')

  const candidate = textOps.length > 180 ? textOps : fallback
  return candidate.trim().slice(0, 14000)
}

function parseGroqJson(raw) {
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    const firstBrace = raw.indexOf('{')
    const lastBrace = raw.lastIndexOf('}')
    if (firstBrace < 0 || lastBrace < 0 || lastBrace <= firstBrace) return null

    try {
      return JSON.parse(raw.slice(firstBrace, lastBrace + 1))
    } catch {
      return null
    }
  }
}

function normalizeAnalysis(parsed) {
  return {
    verdict: ['likely_valid', 'suspicious', 'insufficient_data'].includes(parsed?.verdict)
      ? parsed.verdict
      : 'insufficient_data',
    confidence: clamp(Number(parsed?.confidence) || 0, 0, 100),
    summary: parsed?.summary || 'No clear summary returned by AI.',
    important_info: {
      candidate_name: parsed?.important_info?.candidate_name || null,
      degree_name: parsed?.important_info?.degree_name || null,
      institution: parsed?.important_info?.institution || null,
      registration_or_roll: parsed?.important_info?.registration_or_roll || null,
      issue_or_pass_year: parsed?.important_info?.issue_or_pass_year || null,
    },
    red_flags: Array.isArray(parsed?.red_flags) ? parsed.red_flags.slice(0, 8) : [],
    recommended_action: parsed?.recommended_action || 'Manual review recommended.',
  }
}

export async function POST(req) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (adminProfile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { lawyerId } = await req.json()

    if (!lawyerId) {
      return NextResponse.json({ error: 'lawyerId is required' }, { status: 400 })
    }

    const { data: lawyer, error: lawyerError } = await supabase
      .from('profiles')
      .select('id, full_name, lawyer_details(certificate_url, location, experience, description)')
      .eq('id', lawyerId)
      .single()

    if (lawyerError || !lawyer) {
      return NextResponse.json({ error: 'Lawyer not found' }, { status: 404 })
    }

    const details = Array.isArray(lawyer.lawyer_details) ? lawyer.lawyer_details[0] : lawyer.lawyer_details
    const certificatePath = details?.certificate_url

    if (!certificatePath) {
      return NextResponse.json({ error: 'No certificate uploaded for this lawyer.' }, { status: 400 })
    }

    let certificateFetchUrl = certificatePath

    if (!certificatePath.startsWith('http')) {
      const { data: signedData, error: signedError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .createSignedUrl(certificatePath, 180)

      if (signedError || !signedData?.signedUrl) {
        return NextResponse.json({ error: 'Unable to access certificate file.' }, { status: 500 })
      }

      certificateFetchUrl = signedData.signedUrl
    }

    const fileResponse = await fetch(certificateFetchUrl)
    if (!fileResponse.ok) {
      return NextResponse.json({ error: 'Failed to download certificate.' }, { status: 500 })
    }

    const contentType = fileResponse.headers.get('content-type') || ''
    const arrayBuffer = await fileResponse.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    let extractedText = ''
    if (contentType.includes('pdf') || certificatePath.toLowerCase().endsWith('.pdf')) {
      extractedText = extractPdfText(buffer)
    } else {
      extractedText = buffer.toString('utf8').replace(/\s+/g, ' ').slice(0, 14000)
    }

    if (!extractedText || extractedText.length < 40) {
      extractedText = 'Document text could not be extracted reliably (possibly scanned image PDF).'
    }

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'GROQ_API_KEY is not configured.' }, { status: 500 })
    }

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        temperature: 0.2,
        max_tokens: 700,
        messages: [
          { role: 'system', content: AI_SYSTEM },
          {
            role: 'user',
            content: JSON.stringify({
              lawyer: {
                id: lawyer.id,
                full_name: lawyer.full_name,
                location: details?.location || null,
                experience: details?.experience || null,
                description: details?.description || null,
              },
              document: {
                file_path: certificatePath,
                content_type: contentType || 'unknown',
                extracted_text: extractedText,
              },
            }),
          },
        ],
      }),
    })

    const groqData = await groqRes.json()
    if (!groqRes.ok) {
      return NextResponse.json({ error: groqData?.error?.message || 'Groq request failed.' }, { status: groqRes.status })
    }

    const rawContent = groqData?.choices?.[0]?.message?.content || ''
    const parsed = parseGroqJson(rawContent)
    const analysis = normalizeAnalysis(parsed)

    let auditId = null
    let auditWarning = null

    const { data: auditRow, error: auditError } = await supabase
      .from('lawyer_verification_audits')
      .insert({
        lawyer_id: lawyer.id,
        admin_id: user.id,
        source: 'groq_ai',
        model: 'llama-3.1-8b-instant',
        verdict: analysis.verdict,
        confidence: analysis.confidence,
        summary: analysis.summary,
        important_info: analysis.important_info,
        red_flags: analysis.red_flags,
        recommended_action: analysis.recommended_action,
        extraction_preview: extractedText.slice(0, 4000),
        raw_response: groqData,
      })
      .select('id')
      .single()

    if (auditError) {
      auditWarning = auditError.message
    } else {
      auditId = auditRow?.id || null
    }

    return NextResponse.json({
      analysis,
      auditId,
      auditWarning,
      extractionPreview: extractedText.slice(0, 1200),
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Unexpected server error.' }, { status: 500 })
  }
}
