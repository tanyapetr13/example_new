import type { Booking } from "@/lib/mock-booking";

export function ContactList({
  contacts,
}: {
  contacts: Booking["contacts"];
}) {
  return (
    <ul className="mt-4 flex flex-col gap-2 text-body">
      {contacts.phones.map((phone) => (
        <li key={phone}>
          <a className="underline" href={`tel:${phone}`}>
            {phone}
          </a>
        </li>
      ))}
      <li>
        <a className="underline" href={`mailto:${contacts.email}`}>
          {contacts.email}
        </a>
      </li>
    </ul>
  );
}
