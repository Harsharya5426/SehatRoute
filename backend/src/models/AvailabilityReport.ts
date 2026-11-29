import mongoose, { Schema, Document } from 'mongoose';

export type AvailabilityStatus = 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE' | 'UNKNOWN' | 'CONFLICTING';
export type SourceType = 'PROVIDER_UPDATE' | 'STAFF_UPDATE' | 'PARTNER_FEED' | 'DEMO_SEED' | 'USER_SUBMITTED' | 'UNKNOWN';
export type ConfirmationStatus = 'PROVIDER_CONFIRMED' | 'FACILITY_REPORTED' | 'USER_SUBMITTED' | 'UNKNOWN';
export type QuantityBand = 'LOW' | 'MEDIUM' | 'HIGH' | 'NOT_APPLICABLE';

export interface IAvailabilityReport extends Document {
  reportId: string;
  facilityId: string;
  serviceId: string;
  status: AvailabilityStatus;
  sourceType: SourceType;
  confirmationStatus: ConfirmationStatus;
  reportedBySub?: string;
  reportedAt: string;
  validUntil?: string;
  quantityBand: QuantityBand;
  note?: string;
  isDemoData: boolean;
  reviewStatus: string;
}

const AvailabilityReportSchema: Schema = new Schema(
  {
    reportId: { type: String, required: true, unique: true, index: true },
    facilityId: { type: String, required: true, index: true },
    serviceId: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ['AVAILABLE', 'LIMITED', 'UNAVAILABLE', 'UNKNOWN', 'CONFLICTING'],
      required: true,
    },
    sourceType: {
      type: String,
      enum: ['PROVIDER_UPDATE', 'STAFF_UPDATE', 'PARTNER_FEED', 'DEMO_SEED', 'USER_SUBMITTED', 'UNKNOWN'],
      required: true,
    },
    confirmationStatus: {
      type: String,
      enum: ['PROVIDER_CONFIRMED', 'FACILITY_REPORTED', 'USER_SUBMITTED', 'UNKNOWN'],
      required: true,
    },
    reportedBySub: { type: String },
    reportedAt: { type: String, required: true },
    validUntil: { type: String },
    quantityBand: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'NOT_APPLICABLE'],
      default: 'NOT_APPLICABLE',
    },
    note: { type: String },
    isDemoData: { type: Boolean, default: true },
    reviewStatus: { type: String, default: 'PENDING' },
  },
  { timestamps: true }
);

export const AvailabilityReport = mongoose.model<IAvailabilityReport>(
  'AvailabilityReport',
  AvailabilityReportSchema
);
