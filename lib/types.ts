import type { BookingStatus, DelayId } from "@/lib/booking-options";

export type UserRole = "guest" | "admin";

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface Hotel {
  id: string;
  name: string;
  phone_primary: string;
  phone_secondary: string | null;
  email: string;
}

export interface BookingRecord {
  id: string;
  guest_id: string;
  hotel_id: string;
  check_in_at: string;
  check_out_at: string;
  status: BookingStatus;
  readiness: number;
  delay_option: DelayId | null;
  new_check_in_at: string | null;
  created_at: string;
  updated_at: string;
  hotel: Hotel;
  guest: Pick<Profile, "id" | "full_name" | "role">;
}

export interface BookingInsert {
  guest_id: string;
  hotel_id: string;
  check_in_at: string;
  check_out_at: string;
  status: BookingStatus;
  readiness: number;
}
