import mongoose, { Schema, Document } from 'mongoose';

export interface IChannel extends Document {
    name: string;
    type: string;
    members: mongoose.Types.ObjectId[];
    createdAt: Date;
}

const ChannelSchema: Schema = new Schema({
    name: { type: String, required: true },
    type: { type: String, default: 'public' },
    members: [{ type: Schema.Types.ObjectId, ref: 'User' }]
}, {
    timestamps: true
});

export default mongoose.model<IChannel>('Channel', ChannelSchema);
