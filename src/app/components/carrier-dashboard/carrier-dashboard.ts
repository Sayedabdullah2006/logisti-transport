import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OrderRating } from '../../models';
import { TranslationService } from '../../services/translation.service';
import {
  NewRequest,
  MyOffer,
  AcceptedOrder,
  MOCK_CARRIER_KPIS,
  MOCK_NEW_REQUESTS,
  MOCK_MY_OFFERS,
  MOCK_ACCEPTED_ORDERS,
  MOCK_CARRIER_RATINGS,
} from '../../mock-data';

@Component({
  selector: 'app-carrier-dashboard',
  imports: [FormsModule],
  templateUrl: './carrier-dashboard.html',
  styleUrl: './carrier-dashboard.scss',
})
export class CarrierDashboard {
  protected t = inject(TranslationService);
  activeTab: 'new' | 'offers' | 'accepted' | 'ratings' = 'new';

  // --- Offer Modal ---
  offerModalRequest: NewRequest | null = null;
  offerSubmitted = false;
  offerForm = {
    price: '',
    deliveryDays: '',
    negotiable: true,
    notes: '',
  };

  // --- Edit Offer Modal ---
  editOfferTarget: MyOffer | null = null;
  editOfferForm = {
    price: '',
    deliveryDays: '',
    negotiable: true,
    notes: '',
  };

  // --- Status Update Modal ---
  statusModalOrder: AcceptedOrder | null = null;
  statusUpdateValue = '';

  // --- Vehicle/Driver Modal ---
  vehicleModalOrder: AcceptedOrder | null = null;
  vehicleForm = {
    plate: '',
    driverName: '',
    driverPhone: '',
  };

  // --- Delivery Confirmation Modal ---
  deliveryModalOrder: AcceptedOrder | null = null;
  deliveryForm = {
    date: '',
    receiverName: '',
    photoAttached: false,
  };

  // --- Notification ---
  notification: { message: string; type: 'success' | 'error' | 'info' } | null = null;
  private notificationTimer: any = null;

  // --- Filter state ---
  filterServiceType = '';
  filterRegion = '';

  // Status progression
  statusOptions: string[] = [
    'req.preparing',
    'req.headingToPickup',
    'req.loading',
    'req.loadingDone',
    'req.onTheWay',
    'req.delivered',
  ];

  // Map Arabic status from mock data to translation keys
  private statusArabicToKey: Record<string, string> = {
    'جاري التجهيز': 'req.preparing',
    'في الطريق للتحميل': 'req.headingToPickup',
    'قيد التحميل': 'req.loading',
    'تحميل مكتمل': 'req.loadingDone',
    'في الطريق': 'req.onTheWay',
    'تم التسليم': 'req.delivered',
  };

  getStatusKey(arabicStatus: string): string {
    return this.statusArabicToKey[arabicStatus] ?? arabicStatus;
  }

  kpis = MOCK_CARRIER_KPIS;

  newRequests: NewRequest[] = [...MOCK_NEW_REQUESTS];

  myOffers: MyOffer[] = [...MOCK_MY_OFFERS];

  acceptedOrders: AcceptedOrder[] = [...MOCK_ACCEPTED_ORDERS];

  ratings: OrderRating[] = [...MOCK_CARRIER_RATINGS];

  // --- Computed ---

  get filteredRequests(): NewRequest[] {
    return this.newRequests.filter((req) => {
      const matchType = !this.filterServiceType || req.serviceType === this.filterServiceType;
      const matchRegion = !this.filterRegion || req.region === this.filterRegion;
      return matchType && matchRegion;
    });
  }

  get serviceTypes(): string[] {
    return [...new Set(this.newRequests.map((r) => r.serviceType))];
  }

  get regions(): string[] {
    return [...new Set(this.newRequests.map((r) => r.region))];
  }

  get averageRating(): number {
    if (this.ratings.length === 0) return 0;
    const sum = this.ratings.reduce((acc, r) => acc + r.rating, 0);
    return Math.round((sum / this.ratings.length) * 10) / 10;
  }

  get ratingDistribution(): { star: number; count: number; percentage: number }[] {
    const dist = [5, 4, 3, 2, 1].map((star) => {
      const count = this.ratings.filter((r) => r.rating === star).length;
      return {
        star,
        count,
        percentage: this.ratings.length > 0 ? Math.round((count / this.ratings.length) * 100) : 0,
      };
    });
    return dist;
  }

  get averageRatingRounded(): number {
    return Math.round(this.averageRating);
  }

  get unseenNotificationsCount(): number {
    return this.myOffers.filter((o) => !o.notificationSeen && o.status !== 'pending').length;
  }

  getStatusIndex(status: string): number {
    // Support both translation keys and Arabic strings from mock data
    const key = this.statusArabicToKey[status] ?? status;
    return this.statusOptions.indexOf(key);
  }

  getNextStatus(currentStatus: string): string | null {
    const idx = this.getStatusIndex(currentStatus);
    if (idx >= 0 && idx < this.statusOptions.length - 1) {
      return this.statusOptions[idx + 1];
    }
    return null;
  }

  starsArray(count: number): number[] {
    return Array.from({ length: count }, (_, i) => i);
  }

  emptyStarsArray(count: number): number[] {
    return Array.from({ length: 5 - count }, (_, i) => i);
  }

  // --- Offer Modal ---
  openOfferModal(req: NewRequest) {
    this.offerModalRequest = req;
    this.offerSubmitted = false;
    this.offerForm = { price: '', deliveryDays: '', negotiable: true, notes: '' };
  }

  closeOfferModal() {
    this.offerModalRequest = null;
    this.offerSubmitted = false;
  }

  submitOffer() {
    if (!this.offerModalRequest) return;
    this.myOffers.push({
      requestId: this.offerModalRequest.id,
      origin: this.offerModalRequest.origin,
      originEn: this.offerModalRequest.originEn,
      destination: this.offerModalRequest.destination,
      destinationEn: this.offerModalRequest.destinationEn,
      price: this.offerForm.price || '0',
      deliveryDays: this.offerForm.deliveryDays,
      deliveryDaysEn: this.offerForm.deliveryDays,
      notes: this.offerForm.notes,
      notesEn: this.offerForm.notes,
      negotiable: this.offerForm.negotiable,
      status: 'pending',
      statusLabel: this.t.t('carrier.pendingReply'),
      notificationSeen: true,
    });
    this.newRequests = this.newRequests.filter((r) => r.id !== this.offerModalRequest!.id);
    this.offerSubmitted = true;
  }

  // --- Edit Offer Modal ---
  openEditOffer(offer: MyOffer) {
    this.editOfferTarget = offer;
    this.editOfferForm = {
      price: offer.price,
      deliveryDays: offer.deliveryDays,
      negotiable: offer.negotiable,
      notes: offer.notes,
    };
  }

  closeEditOffer() {
    this.editOfferTarget = null;
  }

  saveEditOffer() {
    if (!this.editOfferTarget) return;
    this.editOfferTarget.price = this.editOfferForm.price;
    this.editOfferTarget.deliveryDays = this.editOfferForm.deliveryDays;
    this.editOfferTarget.negotiable = this.editOfferForm.negotiable;
    this.editOfferTarget.notes = this.editOfferForm.notes;
    this.showNotification(this.t.t('carrier.offerUpdated'), 'success');
    this.closeEditOffer();
  }

  markNotificationSeen(offer: MyOffer) {
    offer.notificationSeen = true;
  }

  // --- Status Update Modal ---
  openStatusModal(order: AcceptedOrder) {
    this.statusModalOrder = order;
    this.statusUpdateValue = this.getStatusKey(order.currentStatus);
  }

  closeStatusModal() {
    this.statusModalOrder = null;
  }

  saveStatusUpdate() {
    if (!this.statusModalOrder) return;
    this.statusModalOrder.currentStatus = this.statusUpdateValue;
    this.showNotification(this.t.t('carrier.statusUpdated'), 'success');
    this.closeStatusModal();
  }

  // --- Vehicle/Driver Modal ---
  openVehicleModal(order: AcceptedOrder) {
    this.vehicleModalOrder = order;
    this.vehicleForm = {
      plate: order.vehiclePlate,
      driverName: order.driverName,
      driverPhone: order.driverPhone,
    };
  }

  closeVehicleModal() {
    this.vehicleModalOrder = null;
  }

  saveVehicleInfo() {
    if (!this.vehicleModalOrder) return;
    this.vehicleModalOrder.vehiclePlate = this.vehicleForm.plate;
    this.vehicleModalOrder.driverName = this.vehicleForm.driverName;
    this.vehicleModalOrder.driverPhone = this.vehicleForm.driverPhone;
    this.showNotification(this.t.t('carrier.vehicleSaved'), 'success');
    this.closeVehicleModal();
  }

  // --- Delivery Confirmation Modal ---
  openDeliveryModal(order: AcceptedOrder) {
    this.deliveryModalOrder = order;
    this.deliveryForm = {
      date: order.deliveryDate || new Date().toISOString().split('T')[0],
      receiverName: order.receiverName,
      photoAttached: false,
    };
  }

  closeDeliveryModal() {
    this.deliveryModalOrder = null;
  }

  confirmDelivery() {
    if (!this.deliveryModalOrder) return;
    this.deliveryModalOrder.deliveryDate = this.deliveryForm.date;
    this.deliveryModalOrder.receiverName = this.deliveryForm.receiverName;
    this.deliveryModalOrder.deliveryConfirmed = true;
    this.deliveryModalOrder.currentStatus = 'req.delivered';
    this.showNotification(this.t.t('carrier.deliverySuccess'), 'success');
    this.closeDeliveryModal();
  }

  // --- Notification ---
  showNotification(message: string, type: 'success' | 'error' | 'info') {
    this.notification = { message, type };
    if (this.notificationTimer) clearTimeout(this.notificationTimer);
    this.notificationTimer = setTimeout(() => {
      this.notification = null;
    }, 4000);
  }

  dismissNotification() {
    this.notification = null;
    if (this.notificationTimer) clearTimeout(this.notificationTimer);
  }
}
