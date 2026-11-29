import mongoose, { Schema, Document } from 'mongoose';

export interface IChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface IJourneyPlan extends Document {
  planId: string;
  userSub: string;
  serviceId: string;
  facilityId: string;
  checklist: IChecklistItem[];
  status: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  isDemoData: boolean;
}

const ChecklistItemSchema = new Schema({
  id: { type: String, required: true },
  text: { type: String, required: true },
  completed: { type: Boolean, default: false },
});

const JourneyPlanSchema: Schema = new Schema(
  {
    planId: { type: String, required: true, unique: true, index: true },
    userSub: { type: String, required: true, index: true },
    serviceId: { type: String, required: true },
    facilityId: { type: String, required: true },
    checklist: [ChecklistItemSchema],
    status: { type: String, default: 'Draft' },
    notes: { type: String },
    isDemoData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const JourneyPlan = mongoose.model<IJourneyPlan>('JourneyPlan', JourneyPlanSchema);
