const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'mentor'], default: 'user' },
  avatar: { type: String, default: '' },
  // User-specific
  resume: {
    filename: String,
    uploadedAt: Date,
    score: { type: Number, default: 0 },
    sections: { type: Object, default: {} }
  },
  careerGoals: [{ type: String }],
  // Mentor-specific
  expertise: [{ type: String }],
  bio: { type: String, default: '' },
  designation: { type: String, default: '' },
  company: { type: String, default: '' },
  isOnline: { type: Boolean, default: false },
  lastSeen: { type: Date, default: Date.now }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
