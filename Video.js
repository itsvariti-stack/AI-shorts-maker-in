import mongoose from 'mongoose';

const SceneSchema = new mongoose.Schema({
  id: Number,
  text: String,
  duration: Number,
  emotion: String,
  visual_direction: String,
  image_prompt: String,
  image: {
    url: String,
    localPath: String,
    provider: String,
  },
  clip: {
    url: String,
    localPath: String,
    provider: String,
  },
}, { _id: false });

const VideoSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // Core content
    topic: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    hook: { type: String, trim: true },
    script: { type: String },
    scenes: [SceneSchema],

    // Generation metadata
    style: {
      type: String,
      enum: ['dramatic', 'educational', 'shocking', 'motivational', 'storytelling', 'cinematic'],
      default: 'dramatic',
    },
    type: {
      type: String,
      enum: ['text-to-short', 'image-to-short'],
      default: 'text-to-short',
    },
    status: {
      type: String,
      enum: ['pending', 'generating', 'complete', 'failed'],
      default: 'pending',
    },

    // Media assets
    voiceover: {
      url: String,
      duration: Number,
      provider: String,
    },
    videoUrl: { type: String },         // Final assembled video (Cloudinary or local)
    thumbnailUrl: { type: String },      // Scene 0 image
    uploadedImageUrl: { type: String },  // For image-to-short

    // AI metadata
    viralScore: { type: Number, min: 0, max: 100 },
    metadata: {
      titles: [String],
      description: String,
      hashtags: [String],
      best_upload_time: String,
      target_audience: String,
    },
    subtitles: mongoose.Schema.Types.Mixed,

    // Searchable text index
    searchText: { type: String, select: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Text search index ─────────────────────────────────────────────
VideoSchema.index({ topic: 'text', hook: 'text', 'metadata.description': 'text' });
VideoSchema.index({ userId: 1, createdAt: -1 });
VideoSchema.index({ userId: 1, status: 1 });

// ── Pre-save: build searchText ─────────────────────────────────────
VideoSchema.pre('save', function (next) {
  this.searchText = [
    this.topic,
    this.hook,
    this.script?.substring(0, 200),
    ...(this.metadata?.hashtags || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  next();
});

// ── Virtual: thumbnail from first scene ────────────────────────────
VideoSchema.virtual('thumbnail').get(function () {
  return this.thumbnailUrl || this.scenes?.[0]?.image?.url || null;
});

// ── Summary virtual (for lists) ───────────────────────────────────
VideoSchema.virtual('summary').get(function () {
  return {
    id: this._id,
    topic: this.topic,
    hook: this.hook,
    style: this.style,
    type: this.type,
    status: this.status,
    thumbnail: this.thumbnail,
    videoUrl: this.videoUrl,
    viralScore: this.viralScore,
    createdAt: this.createdAt,
  };
});

const Video = mongoose.models.Video || mongoose.model('Video', VideoSchema);
export default Video;
