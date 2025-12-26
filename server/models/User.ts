import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    email: string;
    passwordHash: string;
    username: string;
    avatarUrl?: string;
    gender?: 'male' | 'female' | 'other';
    isOnline: boolean;
    createdAt: Date;
}

const UserSchema: Schema = new Schema({
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    username: { type: String, required: true },
    avatarUrl: { type: String },
    gender: { type: String, enum: ['male', 'female', 'other'], default: 'other' },
    isOnline: { type: Boolean, default: false },
}, {
    timestamps: true
});

export default mongoose.model<IUser>('User', UserSchema);
