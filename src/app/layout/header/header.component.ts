import { Component, OnInit, HostListener, inject } from '@angular/core';
import { trigger, transition, style, animate } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';

import { Language } from '@appcore/type/utils.type';
import { ThemeService } from '@appcore/services/theme.service';
import { navLinks } from '@appcore/data/nav-links';
import { NavLinks } from './models/nav-links.interface';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
  animations: [
    trigger('menuAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-20px)' }),
        animate('0.3s ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
      transition(':leave', [
        animate('0.3s ease-in', style({ opacity: 0, transform: 'translateY(-20px)' })),
      ]),
    ]),
  ],
})
export class HeaderComponent implements OnInit {
  private readonly themeService = inject(ThemeService);

  /** Theme state comes from the shared ThemeService (single source of truth). */
  readonly isDark = this.themeService.isDark;

  isScrolled = false;
  isMenuOpen = false;

  /** Idioma actual */
  language: Language = 'es';

  /** Enlaces (ahora con keys de i18n para usar {{ key | translate }}) */
  navLinks: NavLinks[] = navLinks;

  constructor(readonly translate: TranslateService) { }

  ngOnInit(): void {
    const savedLang = (localStorage.getItem('lang') as Language) || (this.translate.currentLang as Language) || 'es';
    this.useLanguage(savedLang);
  }

  // Escucha el evento 'scroll' en la ventana
  @HostListener('window:scroll')
  onWindowScroll() {
    this.isScrolled = window.scrollY > 10;
  }

  // Alterna el estado del menú
  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  // Cierra el menú móvil al hacer clic en un enlace
  closeMenu(): void {
    this.isMenuOpen = false;
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }

  toggleLanguage(): void {
    const next = this.language === 'es' ? 'en' : 'es';
    this.useLanguage(next);
  }

  useLanguage(language: 'es' | 'en') {
    this.language = language;
    this.translate.use(language);
    localStorage.setItem('lang', language);
  }
}
