"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function CreatePage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    mood: "",
    image: null,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [imagePreview, setImagePreview] = useState("")

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData((prev) => ({
        ...prev,
        image: file,
      }))

      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreview(e.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const submitData = new FormData()
      submitData.append("title", formData.title)
      submitData.append("description", formData.description)
      submitData.append("mood", formData.mood)
      submitData.append("image", formData.image)

      const response = await fetch("/api/diary", {
        method: "POST",
        body: submitData,
      })

      const data = await response.json()

      if (data.success) {
        router.push(data.shareableLink)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError("Failed to create entry. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <header className="header">
        <Link href="/" className="back-link">
          ← Back to Gallery
        </Link>
        <h1>Create New Diary Entry</h1>
      </header>

      <main className="main">
        <form onSubmit={handleSubmit} className="create-form">
          {error && <div className="error">{error}</div>}

          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              maxLength={100}
              placeholder="Give your entry a title..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              maxLength={1000}
              rows={4}
              placeholder="Describe your moment, thoughts, or feelings..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="mood">Mood *</label>
            <select id="mood" name="mood" value={formData.mood} onChange={handleInputChange} required>
              <option value="">Select your mood...</option>
              <option value="happy">😊 Happy</option>
              <option value="sad">😢 Sad</option>
              <option value="excited">🤩 Excited</option>
              <option value="calm">😌 Calm</option>
              <option value="anxious">😰 Anxious</option>
              <option value="grateful">🙏 Grateful</option>
              <option value="nostalgic">🥺 Nostalgic</option>
              <option value="hopeful">🌟 Hopeful</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="image">Image *</label>
            <input
              type="file"
              id="image"
              accept="image/jpeg,image/png,image/jpg"
              onChange={handleImageChange}
              required
            />
            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview || "/placeholder.svg"} alt="Preview" />
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? "Creating Entry..." : "Create Entry"}
          </button>
        </form>
      </main>
    </div>
  )
}
