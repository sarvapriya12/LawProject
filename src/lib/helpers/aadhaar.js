const d = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
]

const p = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
]

export function normalizeAadhaar(value = '') {
  return String(value).replace(/\D/g, '')
}

export function isValidAadhaarFormat(value = '') {
  const normalized = normalizeAadhaar(value)
  return /^[2-9]\d{11}$/.test(normalized)
}

export function passesVerhoeff(value = '') {
  const normalized = normalizeAadhaar(value)
  if (!/^\d{12}$/.test(normalized)) return false

  let c = 0
  const reversed = normalized.split('').reverse().map(Number)

  for (let i = 0; i < reversed.length; i += 1) {
    c = d[c][p[i % 8][reversed[i]]]
  }

  return c === 0
}

export function validateAadhaar(value = '') {
  const normalized = normalizeAadhaar(value)

  if (!isValidAadhaarFormat(normalized)) {
    return {
      isValid: false,
      normalized,
      reason: 'Aadhaar must be a 12-digit number starting with 2-9.',
    }
  }

  if (!passesVerhoeff(normalized)) {
    return {
      isValid: false,
      normalized,
      reason: 'Aadhaar checksum validation failed.',
    }
  }

  return {
    isValid: true,
    normalized,
    reason: 'Aadhaar format and checksum are valid.',
  }
}

export async function verifyAadhaarWithProvider({ aadhaarNumber, fullName }) {
  const localValidation = validateAadhaar(aadhaarNumber)
  if (!localValidation.isValid) {
    return {
      ...localValidation,
      provider: 'local-format-check',
    }
  }

  const endpoint = process.env.AADHAAR_API_URL
  const apiKey = process.env.AADHAAR_API_KEY

  // Production integration path: when provider credentials are configured,
  // this block can perform live Aadhaar verification with the external API.
  if (endpoint && apiKey) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          aadhaar_number: localValidation.normalized,
          full_name: fullName || null,
        }),
      })

      const payload = await response.json()
      return {
        isValid: Boolean(payload?.verified),
        normalized: localValidation.normalized,
        reason: payload?.message || (payload?.verified ? 'Aadhaar verified successfully.' : 'Aadhaar verification failed.'),
        provider: 'remote-provider',
        raw: payload,
      }
    } catch {
      return {
        isValid: false,
        normalized: localValidation.normalized,
        reason: 'Remote Aadhaar provider is unreachable.',
        provider: 'remote-provider',
      }
    }
  }

  return {
    ...localValidation,
    provider: 'local-format-check',
    reason: 'Validated by local format + checksum. Remote provider not configured yet.',
  }
}
