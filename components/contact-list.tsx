import { MailIcon, PhoneIcon } from "@/components/icons";

interface ContactListProps {
  contacts: {
    phones: string[];
    email: string;
  };
}

/**
 * Контакты отеля: один значок телефона на общий список номеров
 * и почта со своим значком — как в макете.
 */
export function ContactList({ contacts }: ContactListProps) {
  return (
    <ul className="mt-4.5 flex flex-col gap-5 pl-1">
      {contacts.phones.length > 0 ? (
        <li className="flex items-center gap-5">
          <PhoneIcon className="h-6 w-6 shrink-0 text-primary" />
          <div className="flex flex-col">
            {contacts.phones.map((phone) => (
              <a
                className="text-contact font-medium text-ink hover:text-primary"
                href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                key={phone}
              >
                {phone}
              </a>
            ))}
          </div>
        </li>
      ) : null}
      <li className="flex items-center gap-5">
        <MailIcon className="h-6 w-6 shrink-0 text-primary" />
        <a
          className="text-body text-ink hover:text-primary"
          href={`mailto:${contacts.email}`}
        >
          {contacts.email}
        </a>
      </li>
    </ul>
  );
}
