import { NextResponse } from 'next/server'

const SYSTEM = `You are UniLaw AI, a concise legal assistant for India. 
Help users understand laws, manage legal tasks, find lawyers, and navigate the platform.
Be brief (2-4 sentences max). Mention consulting a qualified lawyer for serious matters.`

export async function POST(req) {
  try {
    const { messages } = await req.json()
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) return NextResponse.json({ error: 'API key not configured' }, { status: 500 })

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        max_tokens: 300,
        messages: [
          { role: 'system', content: SYSTEM },
          ...messages,
        ],
      }),
    })

    const data = await res.json()
    if (!res.ok) return NextResponse.json({ error: data.error?.message || 'API error' }, { status: res.status })
    return NextResponse.json({ reply: data.choices[0]?.message?.content || '' })
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}