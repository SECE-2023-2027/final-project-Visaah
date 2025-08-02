"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { formatDate } from "@/utils/helpers"

export default function DiaryEntryPage({ params }) {
  const router = useRouter()
  const [entry, setEntry] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({})
  const [isOwner, setIsOwner] = useState(false)

  useEffect(() => {
    fetchEntry()
  }, [params.id])

  const fetchEntry = async () => {
    try {
      const response = await fetch(`/api/diary/${params.id}`)
      const data = await response.json()

      if (data.success) {
        setEntry(data.data)
        setEditData({
          title: data.data.title,
          description: data.data.description,
          mood: data.data.mood,
        })
        // Simple ownership check - in a real app, you'd use proper authentication
        setIsOwner(true)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError("Failed to load entry")
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (e) => {
    e.preventDefault()

    try {
      const formData = new FormData()
      formData.append("title", editData.title)
      formData.append("description", editData.description)
      formData.append("mood", editData.mood)

      const response = await fetch(`/api/diary/${params.id}`, {
        method: "PUT",
        body: formData,
      })

      const data = await response.json()

      if (data.success) {
        setEntry(data.data)
        setIsEditing(false)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError("Failed to update entry")
    }
  }

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this entry? This action cannot be undone.")) {
      return
    }

    try {
      const response = await fetch(`/api/diary/${params.id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        router.push("/")
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError("Failed to delete entry")
    }
  }

  const getMoodEmoji = (mood) => {
    const moodEmojis = {
      happy: "😊",
      sad: "😢",
      excited: "🤩",
      calm: "😌",
      anxious: "😰",
      grateful: "🙏",
      nostalgic: "🥺",
      hopeful: "🌟",
    }
    return moodEmojis[mood] || "😊"
  }

  const copyShareLink = () => {
    const url = window.location.href
    navigator.clipboard.writeText(url)
    alert("Share link copied to clipboard!")
  }

  if (loading) return <div className="loading">Loading entry...</div>
  if (error) return <div className="error">Error: {error}</div>
  if (!entry) return <div className="error">Entry not found</div>

  return (
    <div className="container">
      <header className="header">
        <Link href="/" className="back-link">
          ← Back to Gallery
        </Link>
        <div className="entry-actions">
          <button onClick={copyShareLink} className="btn btn-secondary">
            Share Entry
          </button>
          {isOwner && (
            <>
              <button onClick={() => setIsEditing(!isEditing)} className="btn btn-secondary">
                {isEditing ? "Cancel Edit" : "Edit"}
              </button>
              <button onClick={handleDelete} className="btn btn-danger">
                Delete
              </button>
            </>
          )}
        </div>
      </header>

      <main className="main">
        <article className="entry-detail">
          {isEditing ? (
            <form onSubmit={handleEdit} className="edit-form">
              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input
                  type="text"
                  id="title"
                  value={editData.title}
                  onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                  required
                  maxLength={100}
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={editData.description}
                  onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                  required
                  maxLength={1000}
                  rows={4}
                />
              </div>

              <div className="form-group">
                <label htmlFor="mood">Mood</label>
                <select
                  id="mood"
                  value={editData.mood}
                  onChange={(e) => setEditData({ ...editData, mood: e.target.value })}
                  required
                >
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

              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
            </form>
          ) : (
            <>
              <div className="entry-image-full">
                <img src={`data:${entry.imageType};base64,${entry.imageData}`} alt={entry.title} />
              </div>

              <div className="entry-meta">
                <div className="mood-display">
                  {getMoodEmoji(entry.mood)} {entry.mood}
                </div>
                <time>{formatDate(entry.createdAt)}</time>
              </div>

              <h1>{entry.title}</h1>
              <p className="entry-description">{entry.description}</p>
            </>
          )}
        </article>
      </main>
    </div>
  )
}
