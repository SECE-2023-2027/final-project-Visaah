export function generateShareableId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36)
}

export function getClientIP(req) {
  // For Next.js App Router API routes
  const forwarded = req.headers.get?.("x-forwarded-for") || req.headers["x-forwarded-for"]
  const realIP = req.headers.get?.("x-real-ip") || req.headers["x-real-ip"]

  if (forwarded) {
    return forwarded.split(",")[0].trim()
  }

  if (realIP) {
    return realIP
  }

  // Fallback for development
  return "127.0.0.1"
}

export function validateImageFile(file) {
  const allowedTypes = ["image/jpeg", "image/png", "image/jpg"]
  const maxSize = 5 * 1024 * 1024 // 5MB

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: "Only JPEG and PNG images are allowed" }
  }

  if (file.size > maxSize) {
    return { valid: false, error: "Image size must be less than 5MB" }
  }

  return { valid: true }
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}
