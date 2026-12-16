interface IconProps {
  className?: string;
}

/** Дом — пункт «бронь» в нижней панели. */
export function HomeIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.7}
      viewBox="0 0 24 24"
    >
      <path d="M3.2 10.2 12 2.9l8.8 7.3V20a1 1 0 0 1-1 1H4.2a1 1 0 0 1-1-1z" />
    </svg>
  );
}

/** Силуэт гостя — пункт «профиль». */
export function ProfileIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.7}
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="7.6" r="3.9" />
      <path d="M3.9 21c0-4 3.6-6.6 8.1-6.6S20.1 17 20.1 21" />
    </svg>
  );
}

/** Вопрос в круге — пункт «помощь». */
export function HelpIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.7}
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="9.3" />
      <path d="M9.5 9.2a2.6 2.6 0 1 1 3.5 2.5c-.7.3-1 .9-1 1.6v.5" />
      <path d="M12 17.1h.01" strokeWidth={2.1} />
    </svg>
  );
}

/** Стрелка «назад» в шапке внутренних экранов. */
export function ChevronLeftIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
      viewBox="0 0 24 24"
    >
      <path d="M15 3.6 6.6 12l8.4 8.4" />
    </svg>
  );
}

/** Метёлка — строка «Наводим порядок в номере». */
export function BroomIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.6}
      viewBox="0 0 24 24"
    >
      <path d="M20.7 3.3 12.9 11.1" />
      <path d="M12.9 11.1a1.9 1.9 0 0 1 0 2.7l-5.6 5.6-4.7-4.7 5.6-5.6a1.9 1.9 0 0 1 2.7 0z" />
      <path d="M4.7 15h6.8" />
      <circle cx="6.2" cy="6" fill="currentColor" r="1.1" stroke="none" />
      <circle cx="10.1" cy="3.9" fill="currentColor" r=".75" stroke="none" />
    </svg>
  );
}

export function PhoneIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.7}
      viewBox="0 0 24 24"
    >
      <path d="M6.3 3.6c.8-.3 1.7 0 2.1.8l1.3 2.6c.3.7.2 1.5-.4 2l-1 1a13.4 13.4 0 0 0 5.7 5.7l1-1c.5-.6 1.3-.7 2-.4l2.6 1.3c.8.4 1.1 1.3.8 2.1l-.7 1.9c-.4 1-1.4 1.6-2.5 1.5A17.9 17.9 0 0 1 2.9 6.8c-.1-1.1.5-2.1 1.5-2.5z" />
    </svg>
  );
}

export function MailIcon({ className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.7}
      viewBox="0 0 24 24"
    >
      <rect height="15" rx="2.4" width="20" x="2" y="4.5" />
      <path d="m2.8 6.4 9.2 6.4 9.2-6.4" />
    </svg>
  );
}
