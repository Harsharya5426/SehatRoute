import mongoose, { Schema, Document } from 'mongoose';

export interface IService extends Document {
  serviceId: string;
  name: string;
  category: string;
  keywords: string[];
  unit?: string;
  isActive: boolean;
  languageLabels?: Record<string, string>;
}

const ServiceSchema: Schema = new Schema(
  {
    serviceId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    category: { type: String, required: true, index: true },
    keywords: [{ type: String }],
    unit: { type: String },
    isActive: { type: Boolean, default: true },
    languageLabels: { type: Map, of: String, default: {} },
  },
  { timestamps: true }
);

export const Service = mongoose.model<IService>('Service', ServiceSchema);
