import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TransportRequest, CarrierOffer, RatingCriteria, RequestStatus, ExecutionStep } from '../../models';
import { MOCK_TRANSPORT_REQUESTS } from '../../mock-data';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-my-transport-requests',
  imports: [FormsModule],
  templateUrl: './my-transport-requests.html',
  styleUrl: './my-transport-requests.scss',
})
export class MyTransportRequests {
  protected t = inject(TranslationService);
  activeTab: 'all' | RequestStatus = 'all';
  selectedRequest: TransportRequest | null = null;
  detailTab: 'info' | 'offers' | 'tracking' | 'actions' = 'info';

  // Modal states
  showCancelModal = false;
  showEditModal = false;
  showDeliveryModal = false;
  showRateModal = false;
  showReportModal = false;
  showChatModal = false;
  showAcceptConfirm = false;
  showContactModal = false;

  // Cancel form
  cancelReason = '';

  // Edit form
  editForm = {
    shipmentType: '',
    weight: '',
    dimensions: '',
    specialInstructions: '',
    expectedDate: '',
  };

  // Delivery confirmation form
  deliveryForm = {
    receiverName: '',
    deliveryDate: '',
    notes: '',
    hasPhoto: false,
  };

  // Rating form
  ratingForm: RatingCriteria & { comment: string } = {
    timePunctuality: 0,
    goodsSafety: 0,
    driverProfessionalism: 0,
    communication: 0,
    pricing: 0,
    comment: '',
  };

  // Report form
  reportForm = {
    type: '',
    description: '',
    hasEvidence: false,
  };

  reportTypes = [
    'req.delayIssue',
    'req.damageIssue',
    'req.unprofessionalIssue',
    'req.breachIssue',
    'req.invoiceIssue',
    'req.otherIssue',
  ];

  // Chat
  chatOffer: CarrierOffer | null = null;
  chatMessage = '';

  // Offer sort
  offerSortField: 'price' | 'rating' | 'deliveryDays' = 'price';
  offerSortAsc = true;

  // Accept confirm
  offerToAccept: CarrierOffer | null = null;

  // Rating criteria labels
  ratingCriteriaLabels: { key: keyof RatingCriteria; label: string }[] = [
    { key: 'timePunctuality', label: 'req.timePunctuality' },
    { key: 'goodsSafety', label: 'req.goodsSafety' },
    { key: 'driverProfessionalism', label: 'req.driverProfessionalism' },
    { key: 'communication', label: 'req.communication' },
    { key: 'pricing', label: 'req.pricing' },
  ];

  // Execution steps
  executionSteps: { key: ExecutionStep; label: string }[] = [
    { key: 'preparing', label: 'req.preparing' },
    { key: 'heading-to-pickup', label: 'req.headingToPickup' },
    { key: 'loading', label: 'req.loading' },
    { key: 'loading-done', label: 'req.loadingDone' },
    { key: 'on-the-way', label: 'req.onTheWay' },
    { key: 'delivered', label: 'req.delivered' },
  ];

  tabs: { key: 'all' | RequestStatus; label: string }[] = [
    { key: 'all', label: 'req.all' },
    { key: 'waiting', label: 'req.waiting' },
    { key: 'negotiation', label: 'req.negotiation' },
    { key: 'accepted', label: 'req.accepted' },
    { key: 'in-progress', label: 'req.inProgress' },
    { key: 'completed', label: 'req.completed' },
    { key: 'cancelled', label: 'req.cancelled' },
  ];

  requests: TransportRequest[] = MOCK_TRANSPORT_REQUESTS;

  get filteredRequests(): TransportRequest[] {
    if (this.activeTab === 'all') return this.requests;
    return this.requests.filter(r => r.status === this.activeTab);
  }

  getTabCount(key: string): number {
    if (key === 'all') return this.requests.length;
    return this.requests.filter(r => r.status === key).length;
  }

  get totalNewOffers(): number {
    return this.requests.filter(r => r.hasNewOffers).length;
  }

  get sortedOffers(): CarrierOffer[] {
    if (!this.selectedRequest) return [];
    const offers = [...this.selectedRequest.offers];
    offers.sort((a, b) => {
      let valA: number, valB: number;
      switch (this.offerSortField) {
        case 'price':
          valA = a.price;
          valB = b.price;
          break;
        case 'rating':
          valA = a.rating;
          valB = b.rating;
          break;
        case 'deliveryDays':
          valA = a.deliveryDays.includes('يوم واحد') ? 1 : a.deliveryDays.includes('يومين') ? 2 : 3;
          valB = b.deliveryDays.includes('يوم واحد') ? 1 : b.deliveryDays.includes('يومين') ? 2 : 3;
          break;
        default:
          valA = 0;
          valB = 0;
      }
      return this.offerSortAsc ? valA - valB : valB - valA;
    });
    return offers;
  }

  getExecutionStepIndex(step: ExecutionStep): number {
    return this.executionSteps.findIndex(s => s.key === step);
  }

  isStepCompleted(step: ExecutionStep): boolean {
    if (!this.selectedRequest) return false;
    const currentIdx = this.getExecutionStepIndex(this.selectedRequest.executionStep);
    const stepIdx = this.getExecutionStepIndex(step);
    return stepIdx <= currentIdx;
  }

  isStepCurrent(step: ExecutionStep): boolean {
    if (!this.selectedRequest) return false;
    return this.selectedRequest.executionStep === step;
  }

  getStepDate(step: ExecutionStep): string {
    if (!this.selectedRequest) return '';
    const update = this.selectedRequest.executionUpdates.find(u => u.step === step);
    return update ? `${update.date} - ${update.time}` : '';
  }

  canEdit(req: TransportRequest): boolean {
    return req.status === 'waiting' || req.status === 'negotiation';
  }

  canCancel(req: TransportRequest): boolean {
    return req.status === 'waiting' || req.status === 'negotiation';
  }

  canConfirmDelivery(req: TransportRequest): boolean {
    return req.status === 'in-progress' && req.executionStep === 'delivered' && !req.deliveryConfirmed;
  }

  canRate(req: TransportRequest): boolean {
    return (req.status === 'completed' || (req.status === 'in-progress' && req.deliveryConfirmed)) && !req.rated;
  }

  canReport(req: TransportRequest): boolean {
    return req.status === 'in-progress' || req.status === 'completed';
  }

  get averageRating(): number {
    const vals = Object.values(this.ratingForm).filter(v => typeof v === 'number') as number[];
    const nonZero = vals.filter(v => v > 0);
    return nonZero.length > 0 ? Math.round((nonZero.reduce((a, b) => a + b, 0) / nonZero.length) * 10) / 10 : 0;
  }

  // Actions
  openDetails(request: TransportRequest) {
    this.selectedRequest = request;
    if (request.hasNewOffers) {
      request.hasNewOffers = false;
    }
    // Auto-select appropriate detail tab
    if (request.status === 'in-progress' || (request.status === 'completed' && request.executionStep === 'delivered')) {
      this.detailTab = 'tracking';
    } else if (request.offersCount > 0) {
      this.detailTab = 'offers';
    } else {
      this.detailTab = 'info';
    }
  }

  closeDetails() {
    this.selectedRequest = null;
    this.detailTab = 'info';
  }

  sortOffers(field: 'price' | 'rating' | 'deliveryDays') {
    if (this.offerSortField === field) {
      this.offerSortAsc = !this.offerSortAsc;
    } else {
      this.offerSortField = field;
      this.offerSortAsc = field === 'price';
    }
  }

  openChat(offer: CarrierOffer) {
    this.chatOffer = offer;
    this.chatMessage = '';
    this.showChatModal = true;
  }

  sendMessage() {
    if (!this.chatMessage.trim() || !this.chatOffer) return;
    this.chatOffer.chat!.push({
      sender: 'me',
      text: this.chatMessage.trim(),
      time: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
    });
    this.chatMessage = '';
  }

  closeChatModal() {
    this.showChatModal = false;
    this.chatOffer = null;
  }

  promptAcceptOffer(offer: CarrierOffer) {
    this.offerToAccept = offer;
    this.showAcceptConfirm = true;
  }

  confirmAcceptOffer() {
    if (!this.offerToAccept || !this.selectedRequest) return;
    // Accept this offer
    this.offerToAccept.status = 'accepted';
    // Reject others
    this.selectedRequest.offers.forEach(o => {
      if (o.id !== this.offerToAccept!.id) {
        o.status = 'rejected';
      }
    });
    this.selectedRequest.acceptedOffer = this.offerToAccept;
    this.selectedRequest.status = 'accepted';
    this.selectedRequest.statusLabel = this.t.t('req.accepted');
    this.showAcceptConfirm = false;
    this.offerToAccept = null;
  }

  cancelAcceptOffer() {
    this.showAcceptConfirm = false;
    this.offerToAccept = null;
  }

  // Cancel request
  openCancelModal() {
    this.cancelReason = '';
    this.showCancelModal = true;
  }

  confirmCancel() {
    if (!this.selectedRequest || !this.cancelReason.trim()) return;
    this.selectedRequest.status = 'cancelled';
    this.selectedRequest.statusLabel = this.t.t('req.cancelled');
    this.selectedRequest.cancelReason = this.cancelReason;
    this.showCancelModal = false;
    this.closeDetails();
  }

  // Edit request
  openEditModal() {
    if (!this.selectedRequest) return;
    this.editForm = {
      shipmentType: this.selectedRequest.shipmentType,
      weight: this.selectedRequest.weight,
      dimensions: this.selectedRequest.dimensions || '',
      specialInstructions: this.selectedRequest.specialInstructions || '',
      expectedDate: this.selectedRequest.expectedDate || '',
    };
    this.showEditModal = true;
  }

  confirmEdit() {
    if (!this.selectedRequest) return;
    this.selectedRequest.shipmentType = this.editForm.shipmentType;
    this.selectedRequest.weight = this.editForm.weight;
    this.selectedRequest.dimensions = this.editForm.dimensions;
    this.selectedRequest.specialInstructions = this.editForm.specialInstructions;
    this.selectedRequest.expectedDate = this.editForm.expectedDate;
    this.showEditModal = false;
  }

  // Delivery confirmation
  openDeliveryModal() {
    this.deliveryForm = {
      receiverName: '',
      deliveryDate: new Date().toISOString().split('T')[0],
      notes: '',
      hasPhoto: false,
    };
    this.showDeliveryModal = true;
  }

  confirmDelivery() {
    if (!this.selectedRequest || !this.deliveryForm.receiverName.trim()) return;
    this.selectedRequest.deliveryConfirmed = true;
    this.selectedRequest.status = 'completed';
    this.selectedRequest.statusLabel = this.t.t('req.completed');
    this.showDeliveryModal = false;
  }

  // Rating
  openRateModal() {
    this.ratingForm = {
      timePunctuality: 0,
      goodsSafety: 0,
      driverProfessionalism: 0,
      communication: 0,
      pricing: 0,
      comment: '',
    };
    this.showRateModal = true;
  }

  setRating(criteria: keyof RatingCriteria, value: number) {
    this.ratingForm[criteria] = value;
  }

  confirmRating() {
    if (!this.selectedRequest || this.averageRating === 0) return;
    this.selectedRequest.rated = true;
    this.showRateModal = false;
  }

  // Report
  openReportModal() {
    this.reportForm = { type: '', description: '', hasEvidence: false };
    this.showReportModal = true;
  }

  confirmReport() {
    if (!this.reportForm.type || !this.reportForm.description.trim()) return;
    this.showReportModal = false;
    // In real app, would submit to API
  }

  // Contact carrier
  openContactCarrierModal() {
    this.showContactModal = true;
  }

  // Status label map
  private statusKeyMap: Record<string, string> = {
    'waiting': 'req.waiting',
    'negotiation': 'req.negotiation',
    'accepted': 'req.accepted',
    'in-progress': 'req.inProgress',
    'completed': 'req.completed',
    'cancelled': 'req.cancelled',
  };

  getStatusLabel(status: string): string {
    return this.t.t(this.statusKeyMap[status] ?? status);
  }

  // Helpers
  starsArray(count: number): number[] {
    return Array.from({ length: 5 }, (_, i) => i + 1);
  }
}
