const mongoose = require("mongoose");
const {
  USER_ROLES,
  normalizeAllowedBrandIds,
  normalizeRole
} = require("../auth/authorization.service");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    role: {
      type: String,
      required: true,
      trim: true,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.admin,
      set: normalizeRole
    },
    isActive: {
      type: Boolean,
      default: true
    },
    allowedBrandIds: {
      type: [String],
      default: [],
      set: normalizeAllowedBrandIds
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ allowedBrandIds: 1, isActive: 1 });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
