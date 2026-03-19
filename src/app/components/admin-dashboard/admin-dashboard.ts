import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminKPI, Complaint, Carrier, SAUDI_REGIONS, TRANSPORT_TYPES, BilingualItem } from '../../models';
import { TranslationService } from '../../services/translation.service';
import {
  PendingCarrier,
  ActiveCarrier,
  SuspendedCarrier,
  Order,
  TransportCategory,
  Region,
  MOCK_ADMIN_KPIS,
  MOCK_PENDING_CARRIERS,
  MOCK_ACTIVE_CARRIERS,
  MOCK_SUSPENDED_CARRIERS,
  MOCK_ORDERS,
  MOCK_ORDER_STATS,
  MOCK_AVG_RESPONSE_TIME,
  MOCK_AVG_RESPONSE_TIME_EN,
  MOCK_AVG_DELIVERY_TIME,
  MOCK_AVG_DELIVERY_TIME_EN,
  MOCK_COMPLAINTS,
  MOCK_TRANSPORT_CATEGORIES,
  MOCK_REGIONS,
  MOCK_CARRIERS,
} from '../../mock-data';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss',
})
export class AdminDashboard {
  protected t = inject(TranslationService);
  // --- Tab state ---
  activeTab: 'carriers' | 'orders' | 'complaints' | 'content' = 'carriers';
  activeCarrierSubTab: 'pending' | 'active' | 'suspended' = 'active';

  // --- Carrier directory (shared with directory page) ---
  carriers: Carrier[] = [...MOCK_CARRIERS];

  // --- Add/Edit carrier modal ---
  showAddCarrierModal = false;
  showEditCarrierModal = false;
  editingCarrierId: number | null = null;

  // Bilingual lookups
  allRegions = SAUDI_REGIONS;
  allTransportTypes = TRANSPORT_TYPES;

  // New carrier form
  newCarrier = this.getEmptyCarrierForm();

  // --- Modal state ---
  showRejectModal = false;
  showSuspendModal = false;
  showComplaintModal = false;
  rejectNotes = '';
  suspendNotes = '';
  selectedComplaint: Complaint | null = null;
  selectedCarrierId: number | null = null;

  // --- KPI Cards ---
  kpis: AdminKPI[] = [...MOCK_ADMIN_KPIS];

  // --- Carrier Management (US 13.1-13.3) ---
  pendingCarriers: PendingCarrier[] = [...MOCK_PENDING_CARRIERS];

  activeCarriers: ActiveCarrier[] = [...MOCK_ACTIVE_CARRIERS];

  suspendedCarriers: SuspendedCarrier[] = [...MOCK_SUSPENDED_CARRIERS];

  // --- Order Monitoring (US 14.1-14.2) ---
  orders: Order[] = [...MOCK_ORDERS];

  orderStats = { ...MOCK_ORDER_STATS };

  avgResponseTime = MOCK_AVG_RESPONSE_TIME;
  avgResponseTimeEn = MOCK_AVG_RESPONSE_TIME_EN;
  avgDeliveryTime = MOCK_AVG_DELIVERY_TIME;
  avgDeliveryTimeEn = MOCK_AVG_DELIVERY_TIME_EN;

  // --- Complaints (US 14.3) ---
  complaints: Complaint[] = [...MOCK_COMPLAINTS];

  // --- Content Management (US 15.1-15.2) ---
  transportCategories: TransportCategory[] = [...MOCK_TRANSPORT_CATEGORIES];

  regions: Region[] = [...MOCK_REGIONS];

  // --- Tab methods ---
  setTab(tab: 'carriers' | 'orders' | 'complaints' | 'content'): void {
    this.activeTab = tab;
  }

  setCarrierSubTab(sub: 'pending' | 'active' | 'suspended'): void {
    this.activeCarrierSubTab = sub;
  }

  // --- Carrier actions (US 13.1-13.3) ---
  approveCarrier(id: number): void {
    this.pendingCarriers = this.pendingCarriers.filter(c => c.id !== id);
  }

  openRejectModal(id: number): void {
    this.selectedCarrierId = id;
    this.rejectNotes = '';
    this.showRejectModal = true;
  }

  confirmReject(): void {
    if (this.selectedCarrierId !== null) {
      this.pendingCarriers = this.pendingCarriers.filter(c => c.id !== this.selectedCarrierId);
    }
    this.showRejectModal = false;
    this.selectedCarrierId = null;
  }

  openSuspendModal(id: number): void {
    this.selectedCarrierId = id;
    this.suspendNotes = '';
    this.showSuspendModal = true;
  }

  confirmSuspend(): void {
    if (this.selectedCarrierId !== null) {
      const carrier = this.activeCarriers.find(c => c.id === this.selectedCarrierId);
      if (carrier) {
        this.suspendedCarriers.push({
          id: carrier.id,
          name: carrier.name,
          nameEn: carrier.nameEn,
          reason: this.suspendNotes || this.t.t('admin.adminDecision'),
          reasonEn: this.suspendNotes || 'Administrative decision',
          suspensionDate: new Date().toISOString().split('T')[0],
        });
        this.activeCarriers = this.activeCarriers.filter(c => c.id !== this.selectedCarrierId);
      }
    }
    this.showSuspendModal = false;
    this.selectedCarrierId = null;
  }

  reactivateCarrier(id: number): void {
    this.suspendedCarriers = this.suspendedCarriers.filter(c => c.id !== id);
  }

  cycleBadge(carrier: ActiveCarrier): void {
    const badges: Array<'عادي' | 'مميز' | 'موثوق'> = ['عادي', 'مميز', 'موثوق'];
    const idx = badges.indexOf(carrier.badge);
    carrier.badge = badges[(idx + 1) % badges.length];
  }

  // --- Complaint actions (US 14.3) ---
  openComplaintDetail(complaint: Complaint): void {
    this.selectedComplaint = complaint;
    this.showComplaintModal = true;
  }

  resolveComplaint(accepted: boolean): void {
    if (this.selectedComplaint) {
      this.selectedComplaint.status = 'تم الحل';
    }
    this.showComplaintModal = false;
    this.selectedComplaint = null;
  }

  // --- Content Management actions (US 15.1-15.2) ---
  toggleCategory(cat: TransportCategory): void {
    cat.active = !cat.active;
  }

  deleteCategory(id: number): void {
    this.transportCategories = this.transportCategories.filter(c => c.id !== id);
  }

  toggleRegion(region: Region): void {
    region.active = !region.active;
  }

  closeModals(): void {
    this.showRejectModal = false;
    this.showSuspendModal = false;
    this.showComplaintModal = false;
    this.showAddCarrierModal = false;
    this.showEditCarrierModal = false;
    this.selectedCarrierId = null;
    this.selectedComplaint = null;
    this.editingCarrierId = null;
  }

  // --- Status translation ---
  private statusTranslationMap: Record<string, string> = {
    'مكتمل': 'admin.statusComplete',
    'ملغي': 'admin.statusCancelled',
    'قيد التنفيذ': 'admin.statusInProgress',
    'بانتظار الموافقة': 'admin.statusPending',
    'مفتوحة': 'admin.statusOpen',
    'قيد التحقيق': 'admin.statusInvestigating',
    'تم الحل': 'admin.statusResolved',
    'عادي': 'admin.badgeNormal',
    'مميز': 'admin.badgePremium',
    'موثوق': 'admin.badgeTrusted',
    'تأخير في التسليم': 'req.delayIssue',
    'تلف بالبضاعة': 'admin.complaintDamage',
    'عدم الالتزام بالمواصفات': 'admin.complaintSpecs',
    'سوء تعامل': 'admin.complaintMisconduct',
  };

  translateStatus(status: string): string {
    const key = this.statusTranslationMap[status];
    return key ? this.t.t(key) : status;
  }

  // --- Helpers ---
  getStatusClass(status: string): string {
    switch (status) {
      case 'مكتمل':
      case 'تم الحل':
        return 'badge--success';
      case 'ملغي':
        return 'badge--error';
      case 'قيد التنفيذ':
      case 'قيد التحقيق':
        return 'badge--warning';
      case 'بانتظار الموافقة':
      case 'مفتوحة':
        return 'badge--info';
      default:
        return '';
    }
  }

  getBadgeClass(badge: string): string {
    switch (badge) {
      case 'موثوق': return 'carrier-badge--trusted';
      case 'مميز': return 'carrier-badge--premium';
      default: return 'carrier-badge--normal';
    }
  }

  // --- Carrier form helpers ---
  getEmptyCarrierForm() {
    return {
      name: '', nameEn: '',
      licenseNumber: '',
      licenseType: 'نقل بضائع ثقيلة — ترخيص وزارة النقل',
      licenseTypeEn: 'Heavy Freight Transport — Ministry of Transport License',
      contactPerson: '', contactPersonEn: '',
      phone: '', email: '',
      truckCount: 0,
      selectedRegions: [] as string[],
      selectedRegionsEn: [] as string[],
      selectedTransportTypes: [] as string[],
      selectedTransportTypesEn: [] as string[],
      acceptsOnline: true,
      supportsTracking: false,
    };
  }

  bl(item: BilingualItem): string {
    return this.t.isArabic() ? item.ar : item.en;
  }

  openAddCarrierModal(): void {
    this.newCarrier = this.getEmptyCarrierForm();
    this.showAddCarrierModal = true;
  }

  toggleRegionSelection(region: BilingualItem): void {
    const idx = this.newCarrier.selectedRegions.indexOf(region.ar);
    if (idx > -1) {
      this.newCarrier.selectedRegions.splice(idx, 1);
      this.newCarrier.selectedRegionsEn.splice(idx, 1);
    } else {
      this.newCarrier.selectedRegions.push(region.ar);
      this.newCarrier.selectedRegionsEn.push(region.en);
    }
  }

  isRegionSelected(region: BilingualItem): boolean {
    return this.newCarrier.selectedRegions.includes(region.ar);
  }

  toggleTransportTypeSelection(type: BilingualItem): void {
    const idx = this.newCarrier.selectedTransportTypes.indexOf(type.ar);
    if (idx > -1) {
      this.newCarrier.selectedTransportTypes.splice(idx, 1);
      this.newCarrier.selectedTransportTypesEn.splice(idx, 1);
    } else {
      this.newCarrier.selectedTransportTypes.push(type.ar);
      this.newCarrier.selectedTransportTypesEn.push(type.en);
    }
  }

  isTransportTypeSelected(type: BilingualItem): boolean {
    return this.newCarrier.selectedTransportTypes.includes(type.ar);
  }

  saveCarrier(): void {
    const id = this.carriers.length > 0 ? Math.max(...this.carriers.map(c => c.id)) + 1 : 1;
    const carrier: Carrier = {
      id,
      name: this.newCarrier.name,
      nameEn: this.newCarrier.nameEn,
      licenseType: this.newCarrier.licenseType,
      licenseTypeEn: this.newCarrier.licenseTypeEn,
      licenseNumber: this.newCarrier.licenseNumber,
      regions: [...this.newCarrier.selectedRegions],
      regionsEn: [...this.newCarrier.selectedRegionsEn],
      transportTypes: [...this.newCarrier.selectedTransportTypes],
      transportTypesEn: [...this.newCarrier.selectedTransportTypesEn],
      rating: 0,
      reviewCount: 0,
      acceptsOnline: this.newCarrier.acceptsOnline,
      supportsTracking: this.newCarrier.supportsTracking,
      contactPerson: this.newCarrier.contactPerson,
      contactPersonEn: this.newCarrier.contactPersonEn,
      phone: this.newCarrier.phone,
      email: this.newCarrier.email,
      truckCount: this.newCarrier.truckCount,
      badge: 'عادي',
    };
    this.carriers.push(carrier);
    this.activeCarriers.push({
      id: carrier.id,
      name: carrier.name,
      nameEn: carrier.nameEn,
      license: carrier.licenseNumber || '',
      rating: 0,
      ordersCount: 0,
      badge: 'عادي',
    });
    this.showAddCarrierModal = false;
  }

  openEditCarrier(carrier: ActiveCarrier): void {
    const full = this.carriers.find(c => c.id === carrier.id);
    if (full) {
      this.editingCarrierId = carrier.id;
      this.newCarrier = {
        name: full.name, nameEn: full.nameEn,
        licenseNumber: full.licenseNumber || '',
        licenseType: full.licenseType,
        licenseTypeEn: full.licenseTypeEn,
        contactPerson: full.contactPerson || '',
        contactPersonEn: full.contactPersonEn || '',
        phone: full.phone || '', email: full.email || '',
        truckCount: full.truckCount || 0,
        selectedRegions: [...full.regions],
        selectedRegionsEn: [...full.regionsEn],
        selectedTransportTypes: [...full.transportTypes],
        selectedTransportTypesEn: [...full.transportTypesEn],
        acceptsOnline: full.acceptsOnline,
        supportsTracking: full.supportsTracking,
      };
      this.showEditCarrierModal = true;
    }
  }

  updateCarrier(): void {
    if (this.editingCarrierId === null) return;
    const carrierIdx = this.carriers.findIndex(c => c.id === this.editingCarrierId);
    if (carrierIdx > -1) {
      this.carriers[carrierIdx] = {
        ...this.carriers[carrierIdx],
        name: this.newCarrier.name,
        nameEn: this.newCarrier.nameEn,
        licenseNumber: this.newCarrier.licenseNumber,
        licenseType: this.newCarrier.licenseType,
        licenseTypeEn: this.newCarrier.licenseTypeEn,
        contactPerson: this.newCarrier.contactPerson,
        contactPersonEn: this.newCarrier.contactPersonEn,
        phone: this.newCarrier.phone,
        email: this.newCarrier.email,
        truckCount: this.newCarrier.truckCount,
        regions: [...this.newCarrier.selectedRegions],
        regionsEn: [...this.newCarrier.selectedRegionsEn],
        transportTypes: [...this.newCarrier.selectedTransportTypes],
        transportTypesEn: [...this.newCarrier.selectedTransportTypesEn],
        acceptsOnline: this.newCarrier.acceptsOnline,
        supportsTracking: this.newCarrier.supportsTracking,
      };
    }
    const activeIdx = this.activeCarriers.findIndex(c => c.id === this.editingCarrierId);
    if (activeIdx > -1) {
      this.activeCarriers[activeIdx] = {
        ...this.activeCarriers[activeIdx],
        name: this.newCarrier.name,
        nameEn: this.newCarrier.nameEn,
        license: this.newCarrier.licenseNumber,
      };
    }
    this.showEditCarrierModal = false;
    this.editingCarrierId = null;
  }

  deleteCarrier(id: number): void {
    if (confirm(this.t.t('admin.confirmDelete'))) {
      this.carriers = this.carriers.filter(c => c.id !== id);
      this.activeCarriers = this.activeCarriers.filter(c => c.id !== id);
    }
  }
}
