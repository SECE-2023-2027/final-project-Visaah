import { NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import DiaryEntry from "@/models/DiaryEntry"
import { getClientIP } from "@/utils/helpers"

export async function GET(request, { params }) {
  try {
    await dbConnect()

    const entry = await DiaryEntry.findOne({ shareableId: params.id })

    if (!entry) {
      return NextResponse.json({ success: false, error: "Entry not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: entry })
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 })
  }
}

export async function PUT(request, { params }) {
  try {
    await dbConnect()

    const clientIP = getClientIP(request)
    const formData = await request.formData()
    const title = formData.get("title")
    const description = formData.get("description")
    const mood = formData.get("mood")

    const entry = await DiaryEntry.findOne({ shareableId: params.id })

    if (!entry) {
      return NextResponse.json({ success: false, error: "Entry not found" }, { status: 404 })
    }

    // Check if the requester is the creator
    if (entry.creatorIP !== clientIP) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 })
    }

    const updatedEntry = await DiaryEntry.findOneAndUpdate(
      { shareableId: params.id },
      { title, description, mood },
      { new: true, runValidators: true },
    )

    return NextResponse.json({ success: true, data: updatedEntry })
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 })
  }
}

export async function DELETE(request, { params }) {
  try {
    await dbConnect()

    const clientIP = getClientIP(request)
    const entry = await DiaryEntry.findOne({ shareableId: params.id })

    if (!entry) {
      return NextResponse.json({ success: false, error: "Entry not found" }, { status: 404 })
    }

    // Check if the requester is the creator
    if (entry.creatorIP !== clientIP) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 })
    }

    await DiaryEntry.findOneAndDelete({ shareableId: params.id })

    return NextResponse.json({ success: true, message: "Entry deleted successfully" })
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 })
  }
}
