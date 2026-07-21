import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    targetRoles: [{ type: String, trim: true }],
    experienceLevel: {
      type: String,
      enum: ["entry", "mid", "senior"],
      default: "entry",
    },
    trackedTechnologies: [{ type: String, trim: true }],
    avatarUrl: { type: String, default: "" },
    refreshTokenHash: { type: String, default: null },
  },
  { timestamps: true }
);

userSchema.methods.setPassword = async function (plainPassword) {
  const salt = await bcrypt.genSalt(12);
  this.passwordHash = await bcrypt.hash(plainPassword, salt);
};

userSchema.methods.verifyPassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    targetRoles: this.targetRoles,
    experienceLevel: this.experienceLevel,
    trackedTechnologies: this.trackedTechnologies,
    avatarUrl: this.avatarUrl,
    createdAt: this.createdAt,
  };
};

export default mongoose.model("User", userSchema);
