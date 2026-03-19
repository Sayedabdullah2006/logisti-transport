import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Carrier, SAUDI_REGIONS, TRANSPORT_TYPES, SHIPMENT_TYPES, BilingualItem } from '../../models';
import { MOCK_CARRIERS } from '../../mock-data';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-transport-directory-page',
  imports: [FormsModule, RouterModule],
  templateUrl: './transport-directory-page.html',
  styleUrl: './transport-directory-page.scss',
})
export class TransportDirectoryPage {
  protected t = inject(TranslationService);
  searchQuery = '';
  selectedTransportType = '';
  selectedRegion = '';
  acceptsOnline = false;
  supportsTracking = false;

  // Pagination
  currentPage = 1;
  pageSize = 15;

  // Modal states
  detailCarrier: Carrier | null = null;
  requestCarrier: Carrier | null = null;
  requestSent = false;

  // Bilingual lookups from central file
  allRegions: BilingualItem[] = SAUDI_REGIONS;
  allTransportTypes: BilingualItem[] = TRANSPORT_TYPES;
  allShipmentTypes: BilingualItem[] = SHIPMENT_TYPES;

  carriers: Carrier[] = MOCK_CARRIERS;

  // --- Language helpers ---
  bl(item: BilingualItem): string {
    return this.t.isArabic() ? item.ar : item.en;
  }

  getRegionsList(): BilingualItem[] {
    return this.allRegions;
  }

  getTransportTypesList(): BilingualItem[] {
    return this.allTransportTypes;
  }

  getCarrierName(carrier: Carrier): string {
    return this.t.isArabic() ? carrier.name : carrier.nameEn;
  }

  getCarrierLicense(carrier: Carrier): string {
    return this.t.isArabic() ? carrier.licenseType : carrier.licenseTypeEn;
  }

  getCarrierRegions(carrier: Carrier): string {
    const regions = this.t.isArabic() ? carrier.regions : carrier.regionsEn;
    return regions.join(this.t.isArabic() ? '، ' : ', ');
  }

  getCarrierTypes(carrier: Carrier): string[] {
    return this.t.isArabic() ? carrier.transportTypes : carrier.transportTypesEn;
  }

  // --- Pagination ---
  get totalPages(): number {
    return Math.ceil(this.carriers.length / this.pageSize);
  }

  get paginatedCarriers(): Carrier[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.carriers.slice(start, start + this.pageSize);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // --- Stars ---
  getStars(rating: number): number[] {
    return Array.from({ length: 5 }, (_, i) => (i < Math.round(rating) ? 1 : 0));
  }

  // --- Modals ---
  openDetails(carrier: Carrier) {
    this.detailCarrier = carrier;
  }

  closeDetails() {
    this.detailCarrier = null;
  }

  sendRequestFromDetails() {
    const carrier = this.detailCarrier;
    this.detailCarrier = null;
    if (carrier) {
      this.openRequestModal(carrier);
    }
  }

  openRequestModal(carrier: Carrier) {
    this.requestCarrier = carrier;
    this.requestSent = false;
  }

  closeRequestModal() {
    this.requestCarrier = null;
    this.requestSent = false;
  }

  sendRequest() {
    this.requestSent = true;
  }
}
