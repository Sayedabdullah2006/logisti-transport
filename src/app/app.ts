import { Component, inject, HostListener } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslationService } from './services/translation.service';

@Component({
  selector: 'app-root',
  imports: [RouterModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected t = inject(TranslationService);

  sidebarCollapsed = true;
  marketMenuOpen = true;
  isMobile = false;

  @HostListener('window:resize')
  onResize() {
    this.isMobile = window.innerWidth <= 768;
    if (!this.isMobile) {
      this.sidebarCollapsed = false;
    }
  }

  constructor() {
    this.isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    this.sidebarCollapsed = this.isMobile;
  }

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  closeSidebarOnMobile() {
    if (this.isMobile) {
      this.sidebarCollapsed = true;
    }
  }

  toggleMarketMenu() {
    this.marketMenuOpen = !this.marketMenuOpen;
  }

  toggleLanguage() {
    this.t.toggle();
  }
}
