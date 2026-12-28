import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

import { Theme } from '@appcore/type/utils.type';

export const THEME_STORAGE_KEY = 'theme';

const DEFAULT_THEME: Theme = 'dark';

/**
 * Single source of truth for the color theme.
 * It owns the persisted preference and the `dark` class on the root element.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly current = signal<Theme>(this.readStoredTheme());

  readonly theme = this.current.asReadonly();
  readonly isDark = computed(() => this.current() === 'dark');

  constructor() {
    this.apply(this.current());
  }

  toggle(): void {
    this.set(this.isDark() ? 'light' : 'dark');
  }

  set(theme: Theme): void {
    this.current.set(theme);
    this.apply(theme);
    this.persist(theme);
  }

  private apply(theme: Theme): void {
    this.document.documentElement.classList.toggle('dark', theme === 'dark');
  }

  private readStoredTheme(): Theme {
    const stored = this.storage()?.getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : DEFAULT_THEME;
  }

  private persist(theme: Theme): void {
    this.storage()?.setItem(THEME_STORAGE_KEY, theme);
  }

  private storage(): Storage | null {
    return this.document.defaultView?.localStorage ?? null;
  }
}
