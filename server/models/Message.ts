import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage extends Document {
    content: string;
    sender: mongoose.Types.ObjectId;
    channel: mongoose.Types.ObjectId;
    status: 'sent' | 'delivered' | 'read';
    createdAt: Date;
}

const MessageSchema: Schema = new Schema({
    content: { type: String, required: false },
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    channel: { type: Schema.Types.ObjectId, ref: 'Channel', required: true },
    status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },
    attachments: [{
        originalName: String,
        mimeType: String,
        filename: String,
        url: String
    }]
}, {
    timestamps: true
});

export default mongoose.model<IMessage>('Message', MessageSchema);
