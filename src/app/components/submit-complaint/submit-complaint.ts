import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TranslationService } from '../../services/translation.service';

interface MockRequest {
  id: string;
  route: string;
  routeEn: string;
  date: string;
  carrier: string;
  carrierEn: string;
}

@Component({
  selector: 'app-submit-complaint',
  imports: [FormsModule, RouterModule],
  templateUrl: './submit-complaint.html',
  styleUrl: './submit-complaint.scss',
})
export class SubmitComplaint {
  protected t = inject(TranslationService);

  // Steps: 1=select request, 2=write complaint, 3=success
  currentStep = 1;

  selectedRequestId = '';
  complaintType = '';
  complaintDescription = '';
  hasAttachments = false;
  submitted = false;
  complaintNumber = '';

  complaintTypes = [
    { key: 'delay', ar: 'تأخير في التسليم', en: 'Delivery Delay' },
    { key: 'damage', ar: 'تلف البضاعة', en: 'Goods Damage' },
    { key: 'unprofessional', ar: 'سلوك غير مهني', en: 'Unprofessional Behavior' },
    { key: 'breach', ar: 'عدم الالتزام بالاتفاق', en: 'Agreement Breach' },
    { key: 'invoice', ar: 'مشكلة في الفاتورة', en: 'Invoice Issue' },
    { key: 'overcharge', ar: 'مبالغة في التسعير', en: 'Overcharging' },
    { key: 'other', ar: 'أخرى', en: 'Other' },
  ];

  // Mock requests list
  requests: MockRequest[] = [
    { id: 'TR-2026-001', route: 'الرياض → جدة', routeEn: 'Riyadh → Jeddah', date: '2026-03-14', carrier: 'شركة النقل السريع المتحدة', carrierEn: 'United Express Transport Co.' },
    { id: 'TR-2026-002', route: 'الدمام → الرياض', routeEn: 'Dammam → Riyadh', date: '2026-03-12', carrier: 'شركة المسار اللوجستية', carrierEn: 'Al-Masar Logistics Co.' },
    { id: 'TR-2026-003', route: 'جدة → المدينة المنورة', routeEn: 'Jeddah → Madinah', date: '2026-03-10', carrier: 'مؤسسة الخليج للنقل البري', carrierEn: 'Gulf Land Transport Est.' },
    { id: 'TR-2026-005', route: 'المنطقة الشرقية → الرياض', routeEn: 'Eastern Province → Riyadh', date: '2026-03-11', carrier: 'شركة الوطنية للنقل', carrierEn: 'National Transport Co.' },
    { id: 'TR-2026-006', route: 'الرياض → أبها', routeEn: 'Riyadh → Abha', date: '2026-03-09', carrier: 'شركة الجسور اللوجستية', carrierEn: 'Al-Jusoor Logistics Co.' },
    { id: 'TR-2026-007', route: 'جدة → الرياض', routeEn: 'Jeddah → Riyadh', date: '2026-03-01', carrier: 'شركة الجابري إخوان للنقليات', carrierEn: 'Al-Jabri Brothers Transport Co.' },
  ];

  get selectedRequest(): MockRequest | null {
    return this.requests.find(r => r.id === this.selectedRequestId) ?? null;
  }

  getRoute(req: MockRequest): string {
    return this.t.isArabic() ? req.route : req.routeEn;
  }

  getCarrier(req: MockRequest): string {
    return this.t.isArabic() ? req.carrier : req.carrierEn;
  }

  getComplaintTypeLabel(ct: { ar: string; en: string }): string {
    return this.t.isArabic() ? ct.ar : ct.en;
  }

  nextStep() {
    if (this.currentStep === 1 && this.selectedRequestId) {
      this.currentStep = 2;
    } else if (this.currentStep === 2 && this.complaintType && this.complaintDescription.trim()) {
      this.complaintNumber = 'CMP-2026-' + String(Math.floor(Math.random() * 9000) + 1000);
      this.submitted = true;
      this.currentStep = 3;
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  reset() {
    this.currentStep = 1;
    this.selectedRequestId = '';
    this.complaintType = '';
    this.complaintDescription = '';
    this.hasAttachments = false;
    this.submitted = false;
  }
}
