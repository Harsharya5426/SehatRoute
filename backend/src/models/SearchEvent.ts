import mongoose, { Schema, Document } from 'mongoose';

export interface ISearchEvent extends Document {
  eventId: string;
  eventDate: string;
  serviceId?: string;
  keyword?: string;
  state?: string;
  city?: string;
  resultCount: number;
  noSuitableResult: boolean;
  createdAt: string;
  isDemoData: boolean;
}

const SearchEventSchema: Schema = new Schema(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    eventDate: { type: String, required: true, index: true },
    serviceId: { type: String },
    keyword: { type: String },
    state: { type: String },
    city: { type: String },
    resultCount: { type: Number, default: 0 },
    noSuitableResult: { type: Boolean, default: false },
    isDemoData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SearchEvent = mongoose.model<ISearchEvent>('SearchEvent', SearchEventSchema);
