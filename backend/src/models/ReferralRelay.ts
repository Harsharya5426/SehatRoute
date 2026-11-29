import mongoose, { Schema, Document } from 'mongoose';

export interface IReferralRelay extends Document {
  referralId: string;
  createdBySub: string;
  fromFacilityId: string;
  toFacilityId: string;
  serviceCategory: string;
  syntheticPatientAlias: string;
  note?: string;
  status: string;
  s3ObjectKey?: string;
  createdAt: string;
  updatedAt: string;
}

const ReferralRelaySchema: Schema = new Schema(
  {
    referralId: { type: String, required: true, unique: true, index: true },
    createdBySub: { type: String, required: true, index: true },
    fromFacilityId: { type: String, required: true },
    toFacilityId: { type: String, required: true },
    serviceCategory: { type: String, required: true },
    syntheticPatientAlias: { type: String, required: true },
    note: { type: String },
    status: { type: String, default: 'Created' },
    s3ObjectKey: { type: String },
  },
  { timestamps: true }
);

export const ReferralRelay = mongoose.model<IReferralRelay>('ReferralRelay', ReferralRelaySchema);
