import { TestBed } from '@angular/core/testing';

import { THEME_STORAGE_KEY, ThemeService } from './theme.service';

describe('ThemeService', () => {
  const root = document.documentElement;

  beforeEach(() => {
    localStorage.clear();
    root.classList.remove('dark');
  });

  function createService(): ThemeService {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    return TestBed.inject(ThemeService);
  }

  it('should default to dark and apply the dark class when nothing is stored', () => {
    const service = createService();

    expect(service.theme()).toBe('dark');
    expect(service.isDark()).toBe(true);
    expect(root.classList.contains('dark')).toBe(true);
  });

  it('should restore the stored theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');

    const service = createService();

    expect(service.theme()).toBe('light');
    expect(root.classList.contains('dark')).toBe(false);
  });

  it('should ignore an invalid stored value and fall back to dark', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'sepia');

    const service = createService();

    expect(service.theme()).toBe('dark');
  });

  it('should toggle the theme, update the root class and persist it', () => {
    const service = createService();

    service.toggle();

    expect(service.theme()).toBe('light');
    expect(root.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');

    service.toggle();

    expect(service.theme()).toBe('dark');
    expect(root.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });
});
