import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SHIPMENT_TYPES, BilingualItem } from '../../models';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-create-transport-request',
  imports: [FormsModule, RouterModule],
  templateUrl: './create-transport-request.html',
  styleUrl: './create-transport-request.scss',
})
export class CreateTransportRequest {
  protected t = inject(TranslationService);
  currentStep = 1;
  steps = [
    { number: 1, label: 'create.step1' },
    { number: 2, label: 'create.step2' },
    { number: 3, label: 'create.step3' },
  ];

  // Bilingual lookups
  shipmentTypes: BilingualItem[] = SHIPMENT_TYPES;

  // Mock form data
  shipmentData = {
    type: 'بضائع عامة',
    descriptionAr: 'قطع غيار سيارات — 50 صندوق كرتوني',
    descriptionEn: 'Auto spare parts — 50 cardboard boxes',
    weight: '2500',
    volume: '12',
    units: '50',
    value: '75000',
  };

  routeData = {
    originAr: 'الرياض — حي السلي، المنطقة الصناعية الثانية',
    originEn: 'Riyadh — Al-Suli District, 2nd Industrial Area',
    destinationAr: 'جدة — ميناء جدة الإسلامي، بوابة 5',
    destinationEn: 'Jeddah — Jeddah Islamic Port, Gate 5',
    loadDate: '2026-03-20',
    deliveryDate: '2026-03-22',
    flexibility: 'create.flex1',
  };

  published = false;
  requestNumber = '';

  bl(item: BilingualItem): string {
    return this.t.isArabic() ? item.ar : item.en;
  }

  getShipmentTypeDisplay(arValue: string): string {
    const found = this.shipmentTypes.find(st => st.ar === arValue);
    if (!found) return arValue;
    return this.t.isArabic() ? found.ar : found.en;
  }

  get description(): string {
    return this.t.isArabic() ? this.shipmentData.descriptionAr : this.shipmentData.descriptionEn;
  }

  get origin(): string {
    return this.t.isArabic() ? this.routeData.originAr : this.routeData.originEn;
  }

  get destination(): string {
    return this.t.isArabic() ? this.routeData.destinationAr : this.routeData.destinationEn;
  }

  goToStep(step: number) {
    if (step >= 1 && step <= 3) {
      this.currentStep = step;
    }
  }

  publishRequest() {
    this.requestNumber = 'TR-2026-' + String(Math.floor(Math.random() * 9000) + 1000);
    this.published = true;
  }

  resetForm() {
    this.currentStep = 1;
    this.published = false;
    this.shipmentData = { type: 'بضائع عامة', descriptionAr: '', descriptionEn: '', weight: '', volume: '', units: '', value: '' };
    this.routeData = { originAr: '', originEn: '', destinationAr: '', destinationEn: '', loadDate: '', deliveryDate: '', flexibility: 'create.flex1' };
  }
}
