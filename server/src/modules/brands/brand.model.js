const mongoose = require("mongoose");

const brandSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: "",
      trim: true
    },
    metaAdAccountId: {
      type: String,
      default: "",
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    vertical: {
      type: String,
      default: "",
      trim: true
    },
    market: {
      type: String,
      default: "",
      trim: true
    },
    primaryObjective: {
      type: String,
      default: "",
      trim: true
    },
    adAccountName: {
      type: String,
      default: "",
      trim: true
    },
    pageName: {
      type: String,
      default: "",
      trim: true
    },
    instagramHandle: {
      type: String,
      default: "",
      trim: true
    },
    leadForms: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

brandSchema.index({ name: 1 });
brandSchema.index({ isActive: 1, name: 1 });
brandSchema.index({ metaAdAccountId: 1 });

module.exports = mongoose.models.Brand || mongoose.model("Brand", brandSchema);
