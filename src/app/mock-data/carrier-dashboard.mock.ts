// TODO: Replace with API service call

export interface NewRequest {
  id: string;
  origin: string;
  originEn: string;
  destination: string;
  destinationEn: string;
  shipmentType: string;
  shipmentTypeEn: string;
  weight: string;
  loadDate: string;
  expiresIn: string;
  expiresInEn: string;
  serviceType: string;
  serviceTypeEn: string;
  region: string;
  regionEn: string;
}

export interface MyOffer {
  requestId: string;
  origin: string;
  originEn: string;
  destination: string;
  destinationEn: string;
  price: string;
  deliveryDays: string;
  deliveryDaysEn: string;
  notes: string;
  notesEn: string;
  negotiable: boolean;
  status: 'pending' | 'accepted' | 'rejected';
  statusLabel: string;
  notificationSeen: boolean;
}

export interface AcceptedOrder {
  id: string;
  origin: string;
  originEn: string;
  destination: string;
  destinationEn: string;
  shipmentType: string;
  shipmentTypeEn: string;
  agreedPrice: string;
  shipperName: string;
  shipperNameEn: string;
  shipperPhone: string;
  shipperEmail: string;
  currentStatus: string;
  currentStatusEn: string;
  vehiclePlate: string;
  driverName: string;
  driverNameEn: string;
  driverPhone: string;
  deliveryDate: string;
  receiverName: string;
  receiverNameEn: string;
  deliveryConfirmed: boolean;
}

import { OrderRating } from '../models';

export const MOCK_CARRIER_KPIS = [
  { label: 'carrier.newRequests', value: '12', icon: 'inbox' },
  { label: 'carrier.inProgressOrders', value: '5', icon: 'truck' },
  { label: 'carrier.completedThisMonth', value: '23', icon: 'check' },
  { label: 'carrier.avgRating', value: '4.3', icon: 'star' },
];

export const MOCK_NEW_REQUESTS: NewRequest[] = [
  {
    id: 'TR-2026-010',
    origin: 'الرياض',
    originEn: 'Riyadh',
    destination: 'جدة',
    destinationEn: 'Jeddah',
    shipmentType: 'بضائع عامة',
    shipmentTypeEn: 'General Cargo',
    weight: '4,500 كجم',
    loadDate: '2026-03-20',
    expiresIn: '6 ساعات',
    expiresInEn: '6 hours',
    serviceType: 'بضائع عامة',
    serviceTypeEn: 'General Cargo',
    region: 'الوسطى',
    regionEn: 'Central',
  },
  {
    id: 'TR-2026-011',
    origin: 'الدمام',
    originEn: 'Dammam',
    destination: 'الرياض',
    destinationEn: 'Riyadh',
    shipmentType: 'حاويات',
    shipmentTypeEn: 'Containers',
    weight: '22,000 كجم',
    loadDate: '2026-03-19',
    expiresIn: '12 ساعة',
    expiresInEn: '12 hours',
    serviceType: 'حاويات',
    serviceTypeEn: 'Containers',
    region: 'الشرقية',
    regionEn: 'Eastern',
  },
  {
    id: 'TR-2026-012',
    origin: 'جدة',
    originEn: 'Jeddah',
    destination: 'المدينة المنورة',
    destinationEn: 'Madinah',
    shipmentType: 'نقل مبرد',
    shipmentTypeEn: 'Refrigerated',
    weight: '1,800 كجم',
    loadDate: '2026-03-21',
    expiresIn: '3 ساعات',
    expiresInEn: '3 hours',
    serviceType: 'نقل مبرد',
    serviceTypeEn: 'Refrigerated',
    region: 'الغربية',
    regionEn: 'Western',
  },
  {
    id: 'TR-2026-013',
    origin: 'الرياض',
    originEn: 'Riyadh',
    destination: 'القصيم',
    destinationEn: 'Qassim',
    shipmentType: 'إلكترونيات',
    shipmentTypeEn: 'Electronics',
    weight: '750 كجم',
    loadDate: '2026-03-18',
    expiresIn: '24 ساعة',
    expiresInEn: '24 hours',
    serviceType: 'بضائع عامة',
    serviceTypeEn: 'General Cargo',
    region: 'الوسطى',
    regionEn: 'Central',
  },
];

export const MOCK_MY_OFFERS: MyOffer[] = [
  {
    requestId: 'TR-2026-005',
    origin: 'المنطقة الشرقية',
    originEn: 'Eastern Province',
    destination: 'الرياض',
    destinationEn: 'Riyadh',
    price: '8,500',
    deliveryDays: '3 أيام',
    deliveryDaysEn: '3 days',
    notes: '',
    notesEn: '',
    negotiable: true,
    status: 'pending',
    statusLabel: 'carrier.pendingReply',
    notificationSeen: true,
  },
  {
    requestId: 'TR-2026-002',
    origin: 'الدمام',
    originEn: 'Dammam',
    destination: 'الرياض',
    destinationEn: 'Riyadh',
    price: '4,200',
    deliveryDays: 'يومين',
    deliveryDaysEn: '2 days',
    notes: 'شاحنة مبردة متوفرة',
    notesEn: 'Refrigerated truck available',
    negotiable: false,
    status: 'accepted',
    statusLabel: 'carrier.offerAccepted',
    notificationSeen: false,
  },
  {
    requestId: 'TR-2026-009',
    origin: 'جدة',
    originEn: 'Jeddah',
    destination: 'أبها',
    destinationEn: 'Abha',
    price: '6,000',
    deliveryDays: '4 أيام',
    deliveryDaysEn: '4 days',
    notes: '',
    notesEn: '',
    negotiable: true,
    status: 'rejected',
    statusLabel: 'carrier.offerRejected',
    notificationSeen: false,
  },
  {
    requestId: 'TR-2026-004',
    origin: 'الرياض',
    originEn: 'Riyadh',
    destination: 'تبوك',
    destinationEn: 'Tabuk',
    price: '5,800',
    deliveryDays: '5 أيام',
    deliveryDaysEn: '5 days',
    notes: 'التسليم صباحاً',
    notesEn: 'Morning delivery',
    negotiable: true,
    status: 'pending',
    statusLabel: 'carrier.pendingReply',
    notificationSeen: true,
  },
];

export const MOCK_ACCEPTED_ORDERS: AcceptedOrder[] = [
  {
    id: 'TR-2026-002',
    origin: 'الدمام',
    originEn: 'Dammam',
    destination: 'الرياض',
    destinationEn: 'Riyadh',
    shipmentType: 'حاويات',
    shipmentTypeEn: 'Containers',
    agreedPrice: '4,200',
    shipperName: 'محمد العتيبي',
    shipperNameEn: 'Mohammed Al-Otaibi',
    shipperPhone: '0501234567',
    shipperEmail: 'mohammed@example.com',
    currentStatus: 'في الطريق للتحميل',
    currentStatusEn: 'Heading to Pickup',
    vehiclePlate: 'أ ب د 1234',
    driverName: 'خالد السالم',
    driverNameEn: 'Khalid Al-Salem',
    driverPhone: '0559876543',
    deliveryDate: '',
    receiverName: '',
    receiverNameEn: '',
    deliveryConfirmed: false,
  },
  {
    id: 'TR-2026-006',
    origin: 'الرياض',
    originEn: 'Riyadh',
    destination: 'أبها',
    destinationEn: 'Abha',
    shipmentType: 'إلكترونيات',
    shipmentTypeEn: 'Electronics',
    agreedPrice: '7,800',
    shipperName: 'عبدالله الشمري',
    shipperNameEn: 'Abdullah Al-Shammari',
    shipperPhone: '0551112222',
    shipperEmail: 'abdullah@example.com',
    currentStatus: 'جاري التجهيز',
    currentStatusEn: 'Preparing',
    vehiclePlate: '',
    driverName: '',
    driverNameEn: '',
    driverPhone: '',
    deliveryDate: '',
    receiverName: '',
    receiverNameEn: '',
    deliveryConfirmed: false,
  },
  {
    id: 'TR-2026-003',
    origin: 'جدة',
    originEn: 'Jeddah',
    destination: 'المدينة المنورة',
    destinationEn: 'Madinah',
    shipmentType: 'نقل مبرد',
    shipmentTypeEn: 'Refrigerated',
    agreedPrice: '3,500',
    shipperName: 'فهد القحطاني',
    shipperNameEn: 'Fahd Al-Qahtani',
    shipperPhone: '0503334444',
    shipperEmail: 'fahd@example.com',
    currentStatus: 'تم التسليم',
    currentStatusEn: 'Delivered',
    vehiclePlate: 'ه و ز 5678',
    driverName: 'سعد المطيري',
    driverNameEn: 'Saad Al-Mutairi',
    driverPhone: '0557778888',
    deliveryDate: '2026-03-14',
    receiverName: 'أحمد الغامدي',
    receiverNameEn: 'Ahmed Al-Ghamdi',
    deliveryConfirmed: true,
  },
];

export const MOCK_CARRIER_RATINGS: OrderRating[] = [
  {
    orderId: 'TR-2026-003',
    origin: 'جدة',
    originEn: 'Jeddah',
    destination: 'المدينة المنورة',
    destinationEn: 'Madinah',
    rating: 5,
    comment: 'خدمة ممتازة والتسليم في الموعد المحدد',
    commentEn: 'Excellent service and on-time delivery',
    date: '2026-03-14',
    shipperName: 'فهد القحطاني',
    shipperNameEn: 'Fahd Al-Qahtani',
  },
  {
    orderId: 'TR-2026-015',
    origin: 'الرياض',
    originEn: 'Riyadh',
    destination: 'الدمام',
    destinationEn: 'Dammam',
    rating: 4,
    comment: 'جيد بشكل عام، تأخر بسيط في التسليم',
    commentEn: 'Generally good, slight delay in delivery',
    date: '2026-03-10',
    shipperName: 'سلطان العنزي',
    shipperNameEn: 'Sultan Al-Anazi',
  },
  {
    orderId: 'TR-2026-008',
    origin: 'الرياض',
    originEn: 'Riyadh',
    destination: 'جدة',
    destinationEn: 'Jeddah',
    rating: 5,
    comment: 'ناقل محترف وتعامل ممتاز',
    commentEn: 'Professional carrier with excellent service',
    date: '2026-03-05',
    shipperName: 'ناصر الدوسري',
    shipperNameEn: 'Nasser Al-Dosari',
  },
  {
    orderId: 'TR-2026-014',
    origin: 'الدمام',
    originEn: 'Dammam',
    destination: 'جدة',
    destinationEn: 'Jeddah',
    rating: 3,
    comment: 'تأخر في التحميل لكن التسليم كان سليماً',
    commentEn: 'Loading delay but delivery was intact',
    date: '2026-02-28',
    shipperName: 'يوسف الحربي',
    shipperNameEn: 'Yousuf Al-Harbi',
  },
  {
    orderId: 'TR-2026-007',
    origin: 'الرياض',
    originEn: 'Riyadh',
    destination: 'أبها',
    destinationEn: 'Abha',
    rating: 4,
    comment: 'تواصل جيد طوال الرحلة',
    commentEn: 'Good communication throughout the trip',
    date: '2026-02-20',
    shipperName: 'بدر المالكي',
    shipperNameEn: 'Badr Al-Maliki',
  },
  {
    orderId: 'TR-2026-001',
    origin: 'جدة',
    originEn: 'Jeddah',
    destination: 'الرياض',
    destinationEn: 'Riyadh',
    rating: 5,
    comment: 'أفضل ناقل تعاملت معه',
    commentEn: 'Best carrier I have dealt with',
    date: '2026-02-15',
    shipperName: 'علي الزهراني',
    shipperNameEn: 'Ali Al-Zahrani',
  },
];
