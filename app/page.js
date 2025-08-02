"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { formatDate } from "@/utils/helpers"

export default function HomePage() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchEntries()
  }, [])

  const fetchEntries = async () => {
    try {
      const response = await fetch("/api/diary")
      const data = await response.json()

      if (data.success) {
        setEntries(data.data)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError("Failed to load entries")
    } finally {
      setLoading(false)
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

  if (loading) return <div className="loading">Loading your diary entries...</div>
  if (error) return <div className="error">Error: {error}</div>

  return (
    <div className="container">
      <header className="header">
        <h1>Visual Diary</h1>
        <p>Capture your moments and memories</p>
        <Link href="/create" className="btn btn-primary">
          Create New Entry
        </Link>
      </header>

      <main className="main">
        {entries.length === 0 ? (
          <div className="empty-state">
            <h2>No entries yet</h2>
            <p>Start your visual diary journey by creating your first entry!</p>
            <Link href="/create" className="btn btn-primary">
              Create Your First Entry
            </Link>
          </div>
        ) : (
          <div className="gallery">
            {entries.map((entry) => (
              <Link key={entry._id} href={`/diary/${entry.shareableId}`} className="entry-card">
                <div className="entry-image">
                  <img src={`data:${entry.imageType};base64,${entry.imageData}`} alt={entry.title} />
                  <div className="mood-badge">{getMoodEmoji(entry.mood)}</div>
                </div>
                <div className="entry-content">
                  <h3>{entry.title}</h3>
                  <p>{entry.description.substring(0, 100)}...</p>
                  <time>{formatDate(entry.createdAt)}</time>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
