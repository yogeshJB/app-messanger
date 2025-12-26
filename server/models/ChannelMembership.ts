import mongoose, { Schema, Document } from 'mongoose';

export interface IChannelMembership extends Document {
    userId: mongoose.Types.ObjectId;
    channelId: mongoose.Types.ObjectId;
    lastReadAt: Date;
}

const ChannelMembershipSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    channelId: { type: Schema.Types.ObjectId, ref: 'Channel', required: true },
    lastReadAt: { type: Date, default: Date.now }
}, {
    timestamps: true
});

// Ensure a user has only one membership entry per channel
ChannelMembershipSchema.index({ userId: 1, channelId: 1 }, { unique: true });

export default mongoose.model<IChannelMembership>('ChannelMembership', ChannelMembershipSchema);
