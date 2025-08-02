import mongoose from "mongoose"

const DiaryEntrySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Please provide a title"],
    maxlength: [100, "Title cannot be more than 100 characters"],
  },
  description: {
    type: String,
    required: [true, "Please provide a description"],
    maxlength: [1000, "Description cannot be more than 1000 characters"],
  },
  mood: {
    type: String,
    required: [true, "Please select a mood"],
    enum: ["happy", "sad", "excited", "calm", "anxious", "grateful", "nostalgic", "hopeful"],
  },
  imageData: {
    type: String,
    required: [true, "Please upload an image"],
  },
  imageType: {
    type: String,
    required: true,
  },
  creatorIP: {
    type: String,
    required: true,
  },
  shareableId: {
    type: String,
    required: true,
    unique: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.models.DiaryEntry || mongoose.model("DiaryEntry", DiaryEntrySchema)
