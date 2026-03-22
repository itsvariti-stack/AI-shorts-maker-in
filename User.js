import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // never returned by default
    },
    name: {
      type: String,
      trim: true,
      maxlength: [60, 'Name too long'],
    },
    plan: {
      type: String,
      enum: ['free', 'pro', 'team'],
      default: 'free',
    },
    usage: {
      videosGenerated: { type: Number, default: 0 },
      lastReset: { type: Date, default: Date.now },
    },
    googleId: { type: String, sparse: true },
    avatar: { type: String },
    isVerified: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Indexes ──────────────────────────────────────────────────────
UserSchema.index({ email: 1 });
UserSchema.index({ googleId: 1 }, { sparse: true });

// ── Pre-save: hash password ───────────────────────────────────────
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Instance method: compare password ─────────────────────────────
UserSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// ── Virtual: safe public profile ──────────────────────────────────
UserSchema.virtual('profile').get(function () {
  return {
    id: this._id,
    email: this.email,
    name: this.name,
    plan: this.plan,
    usage: this.usage,
    avatar: this.avatar,
    createdAt: this.createdAt,
  };
});

// ── Plan limits ────────────────────────────────────────────────────
UserSchema.methods.canGenerate = function () {
  const limits = { free: 10, pro: 100, team: 500 };
  const limit = limits[this.plan] || 10;
  const now = new Date();
  const resetDate = new Date(this.usage.lastReset);
  // Reset monthly
  if (now.getMonth() !== resetDate.getMonth() || now.getFullYear() !== resetDate.getFullYear()) {
    this.usage.videosGenerated = 0;
    this.usage.lastReset = now;
  }
  return this.usage.videosGenerated < limit;
};

const User = mongoose.models.User || mongoose.model('User', UserSchema);
export default User;
