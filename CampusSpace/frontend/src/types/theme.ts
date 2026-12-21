export type ThemeMode = 'light' | 'dark';

export type UserRole =
  | 'student'
  | 'faculty'
  | 'coordinator'
  | 'admin'
  | 'venue_manager'
  | 'maintenance';

export interface NavItem {
  label: string;
  path: string;
}
