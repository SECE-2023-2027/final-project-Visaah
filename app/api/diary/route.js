import { NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import DiaryEntry from "@/models/DiaryEntry"
import { generateShareableId, getClientIP, validateImageFile } from "@/utils/helpers"

export async function GET() {
  try {
    await dbConnect()

    const entries = await DiaryEntry.find({})
      .select("title description mood shareableId createdAt imageData imageType")
      .sort({ createdAt: -1 })
      .limit(50)

    return NextResponse.json({ success: true, data: entries })
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 })
  }
}

export async function POST(request) {
  try {
    await dbConnect()

    const formData = await request.formData()
    const title = formData.get("title")
    const description = formData.get("description")
    const mood = formData.get("mood")
    const image = formData.get("image")

    // Validation
    if (!title || !description || !mood || !image) {
      return NextResponse.json(
        {
          success: false,
          error: "All fields are required",
        },
        { status: 400 },
      )
    }

    // Validate image
    const imageValidation = validateImageFile(image)
    if (!imageValidation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: imageValidation.error,
        },
        { status: 400 },
      )
    }

    // Convert image to base64
    const bytes = await image.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const imageData = buffer.toString("base64")

    const clientIP = getClientIP(request)

    // Check for duplicate entries from same IP within 1 hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
    const existingEntry = await DiaryEntry.findOne({
      creatorIP: clientIP,
      title: title,
      createdAt: { $gte: oneHourAgo },
    })

    if (existingEntry) {
      return NextResponse.json(
        {
          success: false,
          error: "Duplicate entry detected. Please wait before creating a similar entry.",
        },
        { status: 400 },
      )
    }

    const shareableId = generateShareableId()

    const diaryEntry = await DiaryEntry.create({
      title,
      description,
      mood,
      imageData,
      imageType: image.type,
      creatorIP: clientIP,
      shareableId,
    })

    return NextResponse.json({
      success: true,
      data: diaryEntry,
      shareableLink: `/diary/${shareableId}`,
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 })
  }
}
