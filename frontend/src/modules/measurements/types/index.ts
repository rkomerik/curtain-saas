import { TenantEntity } from '../../../core/types/api.types';

export interface Measurement extends TenantEntity {
  customerId: number;
  measurementDate: string;
  address: string;
  notes?: string;
  rooms: MeasurementRoom[];
}

export interface MeasurementRoom {
  id: number;
  roomName: string;
  windows: MeasurementWindow[];
}

export interface MeasurementWindow {
  id: number;
  windowName: string;
  widthCm: number;
  heightCm: number;
  notes?: string;
}

export interface CreateMeasurementRequest {
  customerId: number;
  measurementDate: string;
  address: string;
  notes?: string;
  rooms: CreateMeasurementRoomRequest[];
}

export interface CreateMeasurementRoomRequest {
  roomName: string;
  windows: CreateMeasurementWindowRequest[];
}

export interface CreateMeasurementWindowRequest {
  windowName: string;
  widthCm: number;
  heightCm: number;
  notes?: string;
}
