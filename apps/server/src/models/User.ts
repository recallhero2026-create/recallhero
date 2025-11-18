import mongoose, { Schema, model } from 'mongoose';

export interface IUser {
  name: string;
  email: string;
  passwordHash: string;
  householdId?: mongoose.Types.ObjectId;
  pushToken?: string;
  notificationPreferences?: {
    recalls?: boolean;
    maintenance?: boolean;
    suggestions?: boolean;
  };
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    householdId: { type: Schema.Types.ObjectId, ref: 'Household' },
    pushToken: { type: String },
    notificationPreferences: {
      recalls: { type: Boolean, default: true },
      maintenance: { type: Boolean, default: true },
      suggestions: { type: Boolean, default: true },
    } as any
  },
  { timestamps: true }
);

const User = model<IUser>('User', userSchema);
export default User;
