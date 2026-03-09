import mongoose, { Document, Schema } from 'mongoose';

export enum PersonaType {
  BUDDY = 'BUDDY',
  SAGE = 'SAGE',
  MOTHER = 'MOTHER',
}

interface IMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: Date;
}

export interface IChatSession extends Document {
  userId: mongoose.Types.ObjectId;
  persona: PersonaType;
  messages: IMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>({
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const chatSessionSchema = new Schema<IChatSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    persona: { type: String, enum: Object.values(PersonaType), required: true },
    messages: [messageSchema],
  },
  { timestamps: true }
);

export const ChatSession =
  mongoose.models.ChatSession || mongoose.model<IChatSession>('ChatSession', chatSessionSchema);
