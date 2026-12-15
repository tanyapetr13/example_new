import type { Booking } from "@/lib/mock-booking";

function PhoneIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0 text-primary"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0 text-primary"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <rect height="16" rx="2" width="20" x="2" y="4" />
      <path d="m2 7 10 7 10-7" />
    </svg>
  );
}

export function ContactList({
  contacts,
}: {
  contacts: Booking["contacts"];
}) {
  return (
    <ul className="mt-4 flex flex-col gap-3 text-body">
      {contacts.phones.map((phone) => (
        <li className="flex items-center gap-3" key={phone}>
          <PhoneIcon />
          <a className="hover:underline" href={`tel:${phone}`}>
            {phone}
          </a>
        </li>
      ))}
      <li className="flex items-center gap-3">
        <MailIcon />
        <a className="hover:underline" href={`mailto:${contacts.email}`}>
          {contacts.email}
        </a>
      </li>
    </ul>
  );
}
