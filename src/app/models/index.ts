/**
 * Shared Models & Interfaces
 * ===========================
 * Central location for all TypeScript interfaces used across components.
 * Developers should import from here when integrating with the backend API.
 *
 * Usage:
 *   import { Carrier, TransportRequest, CarrierOffer } from '../../models';
 */

// ===== Enums =====

export type RequestStatus =
  | 'waiting'
  | 'negotiation'
  | 'accepted'
  | 'in-progress'
  | 'completed'
  | 'cancelled';

export type ExecutionStep =
  | 'preparing'
  | 'heading-to-pickup'
  | 'loading'
  | 'loading-done'
  | 'on-the-way'
  | 'delivered';

export type OfferStatus = 'pending' | 'accepted' | 'rejected';

export type UserRole = 'shipper' | 'carrier' | 'admin';

export type CarrierBadge = 'عادي' | 'مميز' | 'موثوق';

// ===== Carrier / Directory =====

export interface Carrier {
  id: number;
  name: string;
  nameEn: string;
  licenseType: string;
  licenseTypeEn: string;
  licenseNumber?: string;
  regions: string[];
  regionsEn: string[];
  transportTypes: string[];
  transportTypesEn: string[];
  rating: number;
  reviewCount: number;
  acceptsOnline: boolean;
  supportsTracking: boolean;
  contactPerson?: string;
  contactPersonEn?: string;
  phone?: string;
  email?: string;
  truckCount?: number;
  badge?: CarrierBadge;
}

// ===== Transport Request =====

export interface TransportRequest {
  id: string;
  status: RequestStatus;
  statusLabel: string;
  statusLabelEn?: string;
  origin: string;
  originEn?: string;
  destination: string;
  destinationEn?: string;
  shipmentType: string;
  shipmentTypeEn?: string;
  weight: string;
  dimensions?: string;
  dimensionsEn?: string;
  specialInstructions?: string;
  specialInstructionsEn?: string;
  createdDate: string;
  expectedDate?: string;
  offersCount: number;
  hasNewOffers?: boolean;
  offers: CarrierOffer[];
  executionStep: ExecutionStep;
  executionUpdates: ExecutionUpdate[];
  vehicle: VehicleInfo | null;
  acceptedOffer: CarrierOffer | null;
  deliveryConfirmed: boolean;
  rated: boolean;
  cancelReason?: string;
}

export interface ExecutionUpdate {
  step: ExecutionStep;
  date: string;
  time: string;
}

// ===== Offers =====

export interface CarrierOffer {
  id: string;
  carrierName: string;
  carrierNameEn?: string;
  carrierLogo?: string;
  price: number;
  priceFormatted: string;
  deliveryDays: string;
  deliveryDaysEn?: string;
  rating: number;
  tripsCount?: number;
  vehicleType?: string;
  vehicleTypeEn?: string;
  insurance?: boolean;
  negotiable?: boolean;
  notes?: string;
  status: OfferStatus;
  chat?: ChatMessage[];
}

export interface ChatMessage {
  sender: 'me' | 'carrier';
  text: string;
  time: string;
}

// ===== Vehicle & Driver =====

export interface VehicleInfo {
  plateNumber: string;
  vehicleType: string;
  vehicleTypeEn?: string;
  vehicleModel?: string;
  driverName: string;
  driverNameEn?: string;
  driverPhone: string;
  driverLicense?: string;
}

// ===== Rating =====

export interface RatingCriteria {
  timePunctuality: number;
  goodsSafety: number;
  driverProfessionalism: number;
  communication: number;
  pricing: number;
}

export interface OrderRating {
  orderId: string;
  origin: string;
  originEn?: string;
  destination: string;
  destinationEn?: string;
  rating: number;
  comment: string;
  commentEn?: string;
  date: string;
  shipperName: string;
  shipperNameEn?: string;
}

// ===== User / Profile =====

export interface UserProfile {
  id: string;
  role: UserRole;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address?: string;
  commercialRegistration?: string;
  taxNumber?: string;
  status: 'active' | 'pending' | 'suspended';
}

// ===== Admin =====

export interface AdminKPI {
  label: string;
  value: number;
  icon: string;
  trend?: string;
}

export interface Complaint {
  id: string;
  complainant: string;
  complainantEn?: string;
  defendant: string;
  defendantEn?: string;
  orderId: string;
  type: string;
  typeEn?: string;
  status: string;
  statusEn?: string;
  date: string;
  details?: string;
  detailsEn?: string;
}

// ===== Shipment (Create Request Form) =====

export interface ShipmentData {
  type: string;
  description: string;
  weight: string;
  volume: string;
  units: string;
  value: string;
}

export interface RouteData {
  origin: string;
  destination: string;
  loadDate: string;
  deliveryDate: string;
  flexibility: string;
}

// ===== Bilingual Lookup =====

export interface BilingualItem {
  ar: string;
  en: string;
}

export const SAUDI_REGIONS: BilingualItem[] = [
  { ar: 'الرياض', en: 'Riyadh' },
  { ar: 'مكة المكرمة', en: 'Makkah' },
  { ar: 'المنطقة الشرقية', en: 'Eastern Province' },
  { ar: 'المدينة المنورة', en: 'Madinah' },
  { ar: 'القصيم', en: 'Qassim' },
  { ar: 'عسير', en: 'Asir' },
  { ar: 'تبوك', en: 'Tabuk' },
  { ar: 'حائل', en: 'Hail' },
  { ar: 'جازان', en: 'Jazan' },
  { ar: 'نجران', en: 'Najran' },
  { ar: 'الباحة', en: 'Al Baha' },
  { ar: 'الجوف', en: 'Al Jouf' },
  { ar: 'الحدود الشمالية', en: 'Northern Borders' },
];

export const TRANSPORT_TYPES: BilingualItem[] = [
  { ar: 'مقطورة مسطحة', en: 'Flatbed Trailer' },
  { ar: 'مقطورة مغلقة', en: 'Enclosed Trailer' },
  { ar: 'مقطورة مبردة', en: 'Refrigerated Trailer' },
  { ar: 'صهريج', en: 'Tanker' },
  { ar: 'صندوق قلاب', en: 'Dump Box' },
  { ar: 'لوابد', en: 'Lowbed' },
  { ar: 'مكبس نفايات', en: 'Waste Compactor' },
  { ar: 'جوانب عالية', en: 'High Sides' },
  { ar: 'قلابات تريلات', en: 'Dump Trailers' },
  { ar: 'مقطورة سطحة دورين', en: 'Double Deck Flatbed' },
  { ar: 'هوبر - بلكر', en: 'Hopper / Bulker' },
  { ar: 'بلاكر اسمتت - هوابر لنقل الحبوب', en: 'Cement Bulker / Grain Hopper' },
  { ar: 'بضائع عامة', en: 'General Cargo' },
  { ar: 'حاويات', en: 'Containers' },
  { ar: 'نقل مبرد', en: 'Refrigerated' },
  { ar: 'مواد خطرة', en: 'Hazardous Materials' },
  { ar: 'أثاث ومنقولات', en: 'Furniture & Belongings' },
  { ar: 'معدات ثقيلة', en: 'Heavy Equipment' },
  { ar: 'إلكترونيات', en: 'Electronics' },
  { ar: 'مواد غذائية', en: 'Food Products' },
];

export const SHIPMENT_TYPES: BilingualItem[] = [
  { ar: 'بضائع عامة', en: 'General Cargo' },
  { ar: 'نقل مبرد', en: 'Refrigerated' },
  { ar: 'مواد خطرة', en: 'Hazardous Materials' },
  { ar: 'حاويات', en: 'Containers' },
  { ar: 'أثاث ومنقولات', en: 'Furniture & Belongings' },
  { ar: 'إلكترونيات', en: 'Electronics' },
  { ar: 'معدات ثقيلة', en: 'Heavy Equipment' },
];

export const EXECUTION_STEPS: { key: ExecutionStep; labelKey: string }[] = [
  { key: 'preparing', labelKey: 'req.preparing' },
  { key: 'heading-to-pickup', labelKey: 'req.headingToPickup' },
  { key: 'loading', labelKey: 'req.loading' },
  { key: 'loading-done', labelKey: 'req.loadingDone' },
  { key: 'on-the-way', labelKey: 'req.onTheWay' },
  { key: 'delivered', labelKey: 'req.delivered' },
];
