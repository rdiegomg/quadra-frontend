import { Injectable, signal } from '@angular/core';

const THEME_KEY = 'quadra-theme';

/** Quadra se muestra en claro; el modo oscuro es una elección de cada persona y se recuerda. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly isDark = signal(false);

  constructor() {
    this.apply(localStorage.getItem(THEME_KEY) === 'dark');
  }

  toggle(): void {
    this.apply(!this.isDark());
    localStorage.setItem(THEME_KEY, this.isDark() ? 'dark' : 'light');
  }

  private apply(dark: boolean): void {
    this.isDark.set(dark);
    document.documentElement.classList.toggle('dark-theme', dark);
  }
}
