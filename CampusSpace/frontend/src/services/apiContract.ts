import type {
  Booking,
  Department,
  EquipmentItem,
  MaintenanceTicket,
  SystemSettings,
  UserAccount,
  Venue,
} from '@/types';

/**
 * Service interface contract for future Node.js + Express REST API integration.
 * In Phase 1 (Frontend Development), CampusDataContext implements these operations
 * using reactive in-memory mock data.
 */
export interface ICampusApiService {
  getVenues(): Promise<Venue[]>;
  createBooking(payload: Omit<Booking, 'id' | 'status' | 'createdAt'>): Promise<Booking>;
  updateBookingStatus(
    bookingId: string,
    status: Booking['status'],
    reason?: string
  ): Promise<Booking>;
  getDepartments(): Promise<Department[]>;
  getEquipment(): Promise<EquipmentItem[]>;
  createMaintenanceTicket(
    ticket: Omit<MaintenanceTicket, 'id' | 'status' | 'createdAt'>
  ): Promise<MaintenanceTicket>;
  getUsers(): Promise<UserAccount[]>;
  getSettings(): Promise<SystemSettings>;
}
