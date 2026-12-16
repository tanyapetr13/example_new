import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookingRecord, Hotel, Profile } from "@/lib/types";

const bookingSelect = `
  id,
  guest_id,
  hotel_id,
  check_in_at,
  check_out_at,
  status,
  readiness,
  delay_option,
  new_check_in_at,
  created_at,
  updated_at,
  hotel:hotels(id, name, phone_primary, phone_secondary, email),
  guest:profiles!bookings_guest_id_fkey(id, full_name, role)
`;

export async function fetchLatestBooking(
  supabase: SupabaseClient,
): Promise<BookingRecord | null> {
  const { data, error } = await supabase
    .from("bookings")
    .select(bookingSelect)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data as unknown as BookingRecord | null) ?? null;
}

export async function fetchAllBookings(
  supabase: SupabaseClient,
): Promise<BookingRecord[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select(bookingSelect)
    .order("check_in_at", { ascending: true });

  if (error) throw error;
  return (data as unknown as BookingRecord[] | null) ?? [];
}

export async function fetchBookingById(
  supabase: SupabaseClient,
  id: string,
): Promise<BookingRecord | null> {
  const { data, error } = await supabase
    .from("bookings")
    .select(bookingSelect)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return (data as unknown as BookingRecord | null) ?? null;
}

export async function fetchHotels(supabase: SupabaseClient): Promise<Hotel[]> {
  const { data, error } = await supabase
    .from("hotels")
    .select("id, name, phone_primary, phone_secondary, email")
    .order("name", { ascending: true });

  if (error) throw error;
  return (data as Hotel[] | null) ?? [];
}

export async function fetchGuestProfiles(
  supabase: SupabaseClient,
): Promise<Array<Pick<Profile, "id" | "full_name" | "role">>> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("role", "guest")
    .order("full_name", { ascending: true });

  if (error) throw error;
  return (
    (data as Array<Pick<Profile, "id" | "full_name" | "role">> | null) ?? []
  );
}

export async function fetchBookingForHotelContacts(
  supabase: SupabaseClient,
): Promise<Hotel | null> {
  const booking = await fetchLatestBooking(supabase);
  if (booking?.hotel) return booking.hotel;
  const hotels = await fetchHotels(supabase);
  return hotels[0] ?? null;
}
