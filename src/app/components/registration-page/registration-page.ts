import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslationService } from '../../services/translation.service';

interface Truck {
  type: string;
  maxLoad: string;
  features: string[];
}

@Component({
  selector: 'app-registration-page',
  imports: [FormsModule],
  templateUrl: './registration-page.html',
  styleUrl: './registration-page.scss',
})
export class RegistrationPage {
  protected t = inject(TranslationService);
  role: 'shipper' | 'carrier' | null = null;
  currentStep = 1;
  registrationComplete = false;

  // Shipper form data
  shipperData = {
    companyName: '',
    commercialRegNumber: '',
    taxNumber: '',
    contactPerson: '',
    phone: '',
    email: '',
    commercialRegFile: null as File | null,
    otherDocsFile: null as File | null,
  };

  // Carrier form data
  carrierData = {
    companyName: '',
    activityType: '',
    commercialRegNumber: '',
    contactPerson: '',
    phone: '',
    email: '',
    licenseFile: null as File | null,
    licenseNumber: '',
    licenseExpiry: '',
    selectedRegions: [] as string[],
    selectedTransportTypes: [] as string[],
  };

  // Fleet
  trucks: Truck[] = [];
  newTruck: Truck = { type: '', maxLoad: '', features: [] };

  // Regions (Saudi Arabia)
  regions = [
    'منطقة الرياض',
    'منطقة مكة المكرمة',
    'منطقة المدينة المنورة',
    'المنطقة الشرقية',
    'منطقة القصيم',
    'منطقة عسير',
    'منطقة تبوك',
    'منطقة حائل',
    'منطقة الحدود الشمالية',
    'منطقة جازان',
    'منطقة نجران',
    'منطقة الباحة',
    'منطقة الجوف',
  ];

  // Transport types
  transportTypes = [
    'بضائع عامة',
    'حاويات',
    'مواد غذائية',
    'مواد كيميائية',
    'مواد بناء',
    'نقل مبرّد',
    'بضائع ثقيلة',
    'سيارات ومركبات',
  ];

  // Truck types
  truckTypes = [
    'شاحنة مسطحة',
    'شاحنة مغلقة (بوكس)',
    'شاحنة مبرّدة',
    'صهريج',
    'ناقلة حاويات',
    'شاحنة ونش',
    'سطحة نقل سيارات',
  ];

  truckFeatures = ['تبريد', 'تجميد', 'تهوية', 'تتبع GPS', 'حاوية محكمة', 'رافعة هيدروليكية'];

  get totalSteps(): number {
    return this.role === 'carrier' ? 4 : 3;
  }

  get shipperSteps() {
    return [
      { number: 1, label: 'البيانات الأساسية' },
      { number: 2, label: 'رفع المستندات' },
      { number: 3, label: 'مراجعة وتأكيد' },
    ];
  }

  get carrierSteps() {
    return [
      { number: 1, label: 'البيانات الأساسية' },
      { number: 2, label: 'الترخيص والتغطية' },
      { number: 3, label: 'أسطول المركبات' },
      { number: 4, label: 'مراجعة وتأكيد' },
    ];
  }

  get steps() {
    return this.role === 'carrier' ? this.carrierSteps : this.shipperSteps;
  }

  selectRole(role: 'shipper' | 'carrier') {
    this.role = role;
    this.currentStep = 1;
    this.registrationComplete = false;
  }

  resetRole() {
    this.role = null;
    this.currentStep = 1;
    this.registrationComplete = false;
  }

  nextStep() {
    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  onFileChange(event: Event, field: string) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      if (this.role === 'shipper') {
        (this.shipperData as any)[field] = input.files[0];
      } else {
        (this.carrierData as any)[field] = input.files[0];
      }
    }
  }

  toggleRegion(region: string) {
    const idx = this.carrierData.selectedRegions.indexOf(region);
    if (idx > -1) {
      this.carrierData.selectedRegions.splice(idx, 1);
    } else {
      this.carrierData.selectedRegions.push(region);
    }
  }

  isRegionSelected(region: string): boolean {
    return this.carrierData.selectedRegions.includes(region);
  }

  toggleTransportType(type: string) {
    const idx = this.carrierData.selectedTransportTypes.indexOf(type);
    if (idx > -1) {
      this.carrierData.selectedTransportTypes.splice(idx, 1);
    } else {
      this.carrierData.selectedTransportTypes.push(type);
    }
  }

  isTransportTypeSelected(type: string): boolean {
    return this.carrierData.selectedTransportTypes.includes(type);
  }

  toggleTruckFeature(feature: string) {
    const idx = this.newTruck.features.indexOf(feature);
    if (idx > -1) {
      this.newTruck.features.splice(idx, 1);
    } else {
      this.newTruck.features.push(feature);
    }
  }

  isTruckFeatureSelected(feature: string): boolean {
    return this.newTruck.features.includes(feature);
  }

  addTruck() {
    if (this.newTruck.type && this.newTruck.maxLoad) {
      this.trucks.push({ ...this.newTruck, features: [...this.newTruck.features] });
      this.newTruck = { type: '', maxLoad: '', features: [] };
    }
  }

  removeTruck(index: number) {
    this.trucks.splice(index, 1);
  }

  submitRegistration() {
    this.registrationComplete = true;
  }
}
