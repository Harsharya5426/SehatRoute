import mongoose, { Schema, Document } from 'mongoose';

export interface IFacility extends Document {
  facilityId: string;
  name: string;
  type: string;
  state: string;
  city: string;
  addressLabel: string;
  phone: string;
  latitude?: number;
  longitude?: number;
  providerUserSub?: string;
  isActive: boolean;
  dataMode: string;
  createdAt: string;
  updatedAt: string;
}

const FacilitySchema: Schema = new Schema(
  {
    facilityId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    type: { type: String, required: true },
    state: { type: String, required: true, index: true },
    city: { type: String, required: true, index: true },
    addressLabel: { type: String, required: true },
    phone: { type: String, default: '000-000-0000 (Demo)' },
    latitude: { type: Number },
    longitude: { type: Number },
    providerUserSub: { type: String, default: null },
    isActive: { type: Boolean, default: true },
    dataMode: { type: String, default: 'SIMULATED' },
  },
  { timestamps: true }
);

export const Facility = mongoose.model<IFacility>('Facility', FacilitySchema);
