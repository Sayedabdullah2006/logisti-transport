// TODO: Replace with API service call
import { AdminKPI, Complaint } from '../models';

export interface PendingCarrier {
  id: number;
  name: string;
  nameEn: string;
  registrationDate: string;
  documentsCount: number;
  documentsVerified: number;
}

export interface ActiveCarrier {
  id: number;
  name: string;
  nameEn: string;
  license: string;
  rating: number;
  ordersCount: number;
  badge: 'عادي' | 'مميز' | 'موثوق';
}

export interface SuspendedCarrier {
  id: number;
  name: string;
  nameEn: string;
  reason: string;
  reasonEn: string;
  suspensionDate: string;
}

export interface Order {
  id: string;
  shipper: string;
  shipperEn: string;
  carrier: string;
  carrierEn: string;
  route: string;
  routeEn: string;
  status: 'مكتمل' | 'ملغي' | 'قيد التنفيذ' | 'بانتظار الموافقة';
  statusEn: string;
  date: string;
  amount: number;
}

export interface TransportCategory {
  id: number;
  name: string;
  nameEn: string;
  icon: string;
  active: boolean;
}

export interface Region {
  id: number;
  name: string;
  nameEn: string;
  active: boolean;
}

export const MOCK_ADMIN_KPIS: AdminKPI[] = [
  { label: 'admin.totalUsers', value: 2847, icon: 'users', trend: '+12%' },
  { label: 'admin.activeCarriers', value: 184, icon: 'truck', trend: '+5%' },
  { label: 'admin.monthOrders', value: 632, icon: 'package', trend: '+18%' },
  { label: 'admin.openComplaints', value: 23, icon: 'alert', trend: '-8%' },
];

export const MOCK_PENDING_CARRIERS: PendingCarrier[] = [
  { id: 1, name: 'مؤسسة النقل السريع', nameEn: 'Express Transport Est.', registrationDate: '2026-03-10', documentsCount: 5, documentsVerified: 3 },
  { id: 2, name: 'شركة الأمانة للشحن', nameEn: 'Al-Amana Shipping Co.', registrationDate: '2026-03-12', documentsCount: 5, documentsVerified: 5 },
  { id: 3, name: 'مؤسسة الخليج للنقليات', nameEn: 'Gulf Transport Est.', registrationDate: '2026-03-14', documentsCount: 5, documentsVerified: 2 },
  { id: 4, name: 'شركة المسار الذهبي', nameEn: 'Golden Path Co.', registrationDate: '2026-03-15', documentsCount: 5, documentsVerified: 4 },
];

export const MOCK_ACTIVE_CARRIERS: ActiveCarrier[] = [
  { id: 10, name: 'شركة سالك للنقل', nameEn: 'Salik Transport Co.', license: 'TL-2024-0891', rating: 4.8, ordersCount: 342, badge: 'موثوق' },
  { id: 11, name: 'مؤسسة الوطن للشحن', nameEn: 'Al-Watan Shipping Est.', license: 'TL-2024-0456', rating: 4.2, ordersCount: 189, badge: 'مميز' },
  { id: 12, name: 'شركة الرياض للنقليات', nameEn: 'Riyadh Transport Co.', license: 'TL-2023-1102', rating: 3.9, ordersCount: 97, badge: 'عادي' },
  { id: 13, name: 'مؤسسة الشمال للنقل', nameEn: 'Northern Transport Est.', license: 'TL-2025-0203', rating: 4.5, ordersCount: 215, badge: 'مميز' },
];

export const MOCK_SUSPENDED_CARRIERS: SuspendedCarrier[] = [
  { id: 20, name: 'شركة البوادي للشحن', nameEn: 'Al-Bawadi Shipping Co.', reason: 'مخالفة شروط الاستخدام', reasonEn: 'Terms of use violation', suspensionDate: '2026-02-20' },
  { id: 21, name: 'مؤسسة الصحراء للنقل', nameEn: 'Desert Transport Est.', reason: 'شكاوى متكررة من العملاء', reasonEn: 'Repeated customer complaints', suspensionDate: '2026-03-01' },
  { id: 22, name: 'شركة الأفق للنقليات', nameEn: 'Al-Ofuq Transport Co.', reason: 'وثائق منتهية الصلاحية', reasonEn: 'Expired documents', suspensionDate: '2026-03-05' },
];

export const MOCK_ORDERS: Order[] = [
  { id: 'ORD-4521', shipper: 'أحمد العتيبي', shipperEn: 'Ahmed Al-Otaibi', carrier: 'شركة سالك للنقل', carrierEn: 'Salik Transport Co.', route: 'الرياض → جدة', routeEn: 'Riyadh → Jeddah', status: 'مكتمل', statusEn: 'Completed', date: '2026-03-15', amount: 3200 },
  { id: 'ORD-4522', shipper: 'محمد الدوسري', shipperEn: 'Mohammed Al-Dosari', carrier: 'مؤسسة الوطن للشحن', carrierEn: 'Al-Watan Shipping Est.', route: 'الدمام → الرياض', routeEn: 'Dammam → Riyadh', status: 'قيد التنفيذ', statusEn: 'In Progress', date: '2026-03-15', amount: 1800 },
  { id: 'ORD-4523', shipper: 'خالد السبيعي', shipperEn: 'Khalid Al-Subaie', carrier: 'شركة الرياض للنقليات', carrierEn: 'Riyadh Transport Co.', route: 'جدة → المدينة', routeEn: 'Jeddah → Madinah', status: 'ملغي', statusEn: 'Cancelled', date: '2026-03-14', amount: 2500 },
  { id: 'ORD-4524', shipper: 'فهد المالكي', shipperEn: 'Fahd Al-Maliki', carrier: 'مؤسسة الشمال للنقل', carrierEn: 'Northern Transport Est.', route: 'تبوك → الرياض', routeEn: 'Tabuk → Riyadh', status: 'قيد التنفيذ', statusEn: 'In Progress', date: '2026-03-14', amount: 4100 },
  { id: 'ORD-4525', shipper: 'سعد الحربي', shipperEn: 'Saad Al-Harbi', carrier: 'شركة سالك للنقل', carrierEn: 'Salik Transport Co.', route: 'الرياض → أبها', routeEn: 'Riyadh → Abha', status: 'مكتمل', statusEn: 'Completed', date: '2026-03-13', amount: 5600 },
  { id: 'ORD-4526', shipper: 'عبدالله الشمري', shipperEn: 'Abdullah Al-Shammari', carrier: 'مؤسسة الوطن للشحن', carrierEn: 'Al-Watan Shipping Est.', route: 'جدة → الدمام', routeEn: 'Jeddah → Dammam', status: 'بانتظار الموافقة', statusEn: 'Pending Approval', date: '2026-03-13', amount: 2900 },
  { id: 'ORD-4527', shipper: 'ياسر القحطاني', shipperEn: 'Yasser Al-Qahtani', carrier: 'شركة الرياض للنقليات', carrierEn: 'Riyadh Transport Co.', route: 'الرياض → حائل', routeEn: 'Riyadh → Hail', status: 'مكتمل', statusEn: 'Completed', date: '2026-03-12', amount: 3800 },
  { id: 'ORD-4528', shipper: 'بندر العنزي', shipperEn: 'Bandar Al-Anazi', carrier: 'مؤسسة الشمال للنقل', carrierEn: 'Northern Transport Est.', route: 'المدينة → جدة', routeEn: 'Madinah → Jeddah', status: 'قيد التنفيذ', statusEn: 'In Progress', date: '2026-03-12', amount: 1500 },
];

export const MOCK_ORDER_STATS = {
  total: 632,
  completed: 418,
  cancelled: 34,
  inProgress: 180,
};

export const MOCK_AVG_RESPONSE_TIME = '٤٥ دقيقة';
export const MOCK_AVG_RESPONSE_TIME_EN = '45 minutes';
export const MOCK_AVG_DELIVERY_TIME = '١٨ ساعة';
export const MOCK_AVG_DELIVERY_TIME_EN = '18 hours';

export const MOCK_COMPLAINTS: Complaint[] = [
  { id: 'CMP-301', complainant: 'أحمد العتيبي', complainantEn: 'Ahmed Al-Otaibi', defendant: 'شركة البوادي للشحن', defendantEn: 'Al-Bawadi Shipping Co.', orderId: 'ORD-4401', type: 'تأخير في التسليم', typeEn: 'Delivery Delay', status: 'مفتوحة', statusEn: 'Open', date: '2026-03-14', details: 'تم تأخير الشحنة لمدة 3 أيام عن الموعد المحدد دون إشعار مسبق. العميل يطالب بتعويض عن التأخير وعدم الالتزام بالموعد المتفق عليه.', detailsEn: 'The shipment was delayed by 3 days without prior notice. The client demands compensation for the delay and failure to meet the agreed deadline.' },
  { id: 'CMP-302', complainant: 'محمد الدوسري', complainantEn: 'Mohammed Al-Dosari', defendant: 'مؤسسة الصحراء للنقل', defendantEn: 'Desert Transport Est.', orderId: 'ORD-4389', type: 'تلف بالبضاعة', typeEn: 'Goods Damage', status: 'قيد التحقيق', statusEn: 'Under Investigation', date: '2026-03-12', details: 'وصلت البضاعة بحالة سيئة مع وجود كسور في 3 صناديق من أصل 10. المرسل يطالب بتعويض كامل عن البضاعة المتضررة.', detailsEn: 'The goods arrived in poor condition with breakage in 3 out of 10 boxes. The sender demands full compensation for the damaged goods.' },
  { id: 'CMP-303', complainant: 'خالد السبيعي', complainantEn: 'Khalid Al-Subaie', defendant: 'شركة الأفق للنقليات', defendantEn: 'Al-Ofuq Transport Co.', orderId: 'ORD-4356', type: 'عدم الالتزام بالمواصفات', typeEn: 'Specification Non-compliance', status: 'تم الحل', statusEn: 'Resolved', date: '2026-03-08', details: 'تم استخدام شاحنة غير مبردة لنقل بضائع تحتاج تبريد. تم التعويض بمبلغ 5000 ريال.', detailsEn: 'A non-refrigerated truck was used to transport goods requiring refrigeration. Compensation of 5,000 SAR was provided.' },
  { id: 'CMP-304', complainant: 'فهد المالكي', complainantEn: 'Fahd Al-Maliki', defendant: 'شركة سالك للنقل', defendantEn: 'Salik Transport Co.', orderId: 'ORD-4420', type: 'سوء تعامل', typeEn: 'Misconduct', status: 'مفتوحة', statusEn: 'Open', date: '2026-03-15', details: 'سائق الشاحنة رفض تسليم البضاعة في الموقع المحدد وطالب بمبلغ إضافي.', detailsEn: 'The truck driver refused to deliver the goods at the specified location and demanded an additional payment.' },
  { id: 'CMP-305', complainant: 'سعد الحربي', complainantEn: 'Saad Al-Harbi', defendant: 'مؤسسة الوطن للشحن', defendantEn: 'Al-Watan Shipping Est.', orderId: 'ORD-4445', type: 'تأخير في التسليم', typeEn: 'Delivery Delay', status: 'قيد التحقيق', statusEn: 'Under Investigation', date: '2026-03-13', details: 'تأخير يومين عن الموعد المحدد مع عدم الرد على الاتصالات.', detailsEn: 'Two-day delay beyond the scheduled date with no response to calls.' },
];

export const MOCK_TRANSPORT_CATEGORIES: TransportCategory[] = [
  { id: 1, name: 'نقل بضائع عامة', nameEn: 'General Cargo Transport', icon: '📦', active: true },
  { id: 2, name: 'نقل مبرّد', nameEn: 'Refrigerated Transport', icon: '❄️', active: true },
  { id: 3, name: 'نقل مواد خطرة', nameEn: 'Hazardous Materials Transport', icon: '⚠️', active: false },
  { id: 4, name: 'نقل أثاث', nameEn: 'Furniture Transport', icon: '🪑', active: true },
  { id: 5, name: 'نقل معدات ثقيلة', nameEn: 'Heavy Equipment Transport', icon: '🏗️', active: true },
];

export const MOCK_REGIONS: Region[] = [
  { id: 1, name: 'الرياض', nameEn: 'Riyadh', active: true },
  { id: 2, name: 'مكة المكرمة', nameEn: 'Makkah', active: true },
  { id: 3, name: 'المدينة المنورة', nameEn: 'Madinah', active: true },
  { id: 4, name: 'المنطقة الشرقية', nameEn: 'Eastern Province', active: true },
  { id: 5, name: 'القصيم', nameEn: 'Qassim', active: true },
  { id: 6, name: 'تبوك', nameEn: 'Tabuk', active: true },
  { id: 7, name: 'حائل', nameEn: 'Hail', active: false },
  { id: 8, name: 'عسير', nameEn: 'Asir', active: true },
  { id: 9, name: 'جازان', nameEn: 'Jazan', active: false },
  { id: 10, name: 'نجران', nameEn: 'Najran', active: true },
];
