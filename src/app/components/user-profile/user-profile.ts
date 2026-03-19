import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslationService } from '../../services/translation.service';

interface Document {
  id: string;
  name: string;
  type: string;
  uploadDate: string;
  status: 'approved' | 'pending' | 'rejected';
  statusLabel: string;
}

interface Truck {
  id: string;
  type: string;
  plateNumber: string;
  maxLoad: string;
  features: string[];
  active: boolean;
}

interface NotificationSettings {
  email: boolean;
  sms: boolean;
  platform: boolean;
  events: {
    newOffers: boolean;
    statusUpdates: boolean;
    payment: boolean;
    marketing: boolean;
  };
}

@Component({
  selector: 'app-user-profile',
  imports: [FormsModule],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.scss',
})
export class UserProfile {
  protected t = inject(TranslationService);
  activeTab: 'basic' | 'documents' | 'notifications' | 'fleet' = 'basic';
  editMode = false;
  saveSuccess = false;
  userRole: 'shipper' | 'carrier' = 'carrier';
  accountStatus: 'active' | 'suspended' = 'active';
  dragOver = false;

  profile = {
    companyName: 'شركة النقل السريع',
    contactPerson: 'سعيد الغامدي',
    phone: '+966 55 123 4567',
    email: 'info@fast-transport.sa',
    address: 'الرياض، حي العليا، شارع الملك فهد',
    emergencyContact: '+966 55 765 4321',
    commercialRegistration: '1010234567',
    taxNumber: '300123456700003',
  };

  profileBackup = { ...this.profile };

  documents: Document[] = [
    {
      id: 'DOC-001',
      name: 'السجل التجاري',
      type: 'PDF',
      uploadDate: '2026-01-15',
      status: 'approved',
      statusLabel: 'معتمد',
    },
    {
      id: 'DOC-002',
      name: 'رخصة النقل',
      type: 'PDF',
      uploadDate: '2026-02-20',
      status: 'pending',
      statusLabel: 'قيد المراجعة',
    },
    {
      id: 'DOC-003',
      name: 'شهادة التأمين',
      type: 'PDF',
      uploadDate: '2026-03-01',
      status: 'rejected',
      statusLabel: 'مرفوض',
    },
  ];

  notifications: NotificationSettings = {
    email: true,
    sms: true,
    platform: true,
    events: {
      newOffers: true,
      statusUpdates: true,
      payment: true,
      marketing: false,
    },
  };

  trucks: Truck[] = [
    {
      id: 'TRK-001',
      type: 'شاحنة مبردة',
      plateNumber: 'أ ب ت 1234',
      maxLoad: '12,000 كجم',
      features: ['تبريد', 'GPS', 'تتبع مباشر'],
      active: true,
    },
    {
      id: 'TRK-002',
      type: 'شاحنة مسطحة',
      plateNumber: 'د ه و 5678',
      maxLoad: '25,000 كجم',
      features: ['GPS', 'حمولة ثقيلة'],
      active: true,
    },
    {
      id: 'TRK-003',
      type: 'شاحنة حاويات',
      plateNumber: 'ز ح ط 9012',
      maxLoad: '30,000 كجم',
      features: ['GPS', 'تتبع مباشر', 'حاويات 40 قدم'],
      active: false,
    },
  ];

  tabs = [
    { key: 'basic' as const, label: 'معلومات أساسية', icon: 'user' },
    { key: 'documents' as const, label: 'المستندات', icon: 'file' },
    { key: 'notifications' as const, label: 'إعدادات الإشعارات', icon: 'bell' },
  ];

  carrierTabs = [
    ...this.tabs,
    { key: 'fleet' as const, label: 'الأسطول', icon: 'truck' },
  ];

  get visibleTabs() {
    return this.userRole === 'carrier' ? this.carrierTabs : this.tabs;
  }

  get roleLabel(): string {
    return this.userRole === 'shipper' ? 'طالب نقل' : 'ناقل';
  }

  get statusLabel(): string {
    return this.accountStatus === 'active' ? 'نشط' : 'معلق';
  }

  get userInitial(): string {
    return this.profile.contactPerson.charAt(0);
  }

  setTab(tab: 'basic' | 'documents' | 'notifications' | 'fleet') {
    this.activeTab = tab;
    this.saveSuccess = false;
  }

  enableEdit() {
    this.profileBackup = { ...this.profile };
    this.editMode = true;
    this.saveSuccess = false;
  }

  cancelEdit() {
    this.profile = { ...this.profileBackup };
    this.editMode = false;
    this.saveSuccess = false;
  }

  saveProfile() {
    this.editMode = false;
    this.saveSuccess = true;
    setTimeout(() => (this.saveSuccess = false), 4000);
  }

  toggleTruck(truck: Truck) {
    truck.active = !truck.active;
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.dragOver = true;
  }

  onDragLeave() {
    this.dragOver = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragOver = false;
  }

  uploadDocument() {
    // placeholder for file upload
  }

  addTruck() {
    // placeholder for adding truck
  }
}
