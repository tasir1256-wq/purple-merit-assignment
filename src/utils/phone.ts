// The national number without the country code: drops the "+91" the field adds itself,
// or a pasted "91" in front of a full 10-digit number.
export const phoneDigits = (value: string) => {
  const trimmed = value.trim()
  const local = trimmed.startsWith('+91') ? trimmed.slice(3) : trimmed
  return local.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '')
}

export const formatPhone = (value: string) => {
  const digits = phoneDigits(value).slice(0, 10)
  return `+91 ${digits.slice(0, 5)}${digits.length > 5 ? ' ' + digits.slice(5) : ''}`.trim()
}
