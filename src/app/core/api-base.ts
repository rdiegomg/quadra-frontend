import { environment } from '../../environments/environment';

export const DEMO_KEY = 'quadra_demo';

export function isDemoMode(): boolean {
  return localStorage.getItem(DEMO_KEY) === '1';
}

export function apiBase(): string {
  return isDemoMode() ? environment.demoApiUrl : environment.apiUrl;
}
