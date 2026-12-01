// Google sign-in button built to Google's branding guidelines: the multicolour
// "G" logo (never recoloured or replaced with an icon-library icon), one of the
// three approved themes, Google Sans Medium 14px on a 20px line, 12px / 10px /
// 12px padding, and the label as the button's accessible name.

import type { ReactNode } from "react";

const GOOGLE_G_LOGO: ReactNode = (
  <svg
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width={18}
    height={18}
    style={{ display: "block", flexShrink: 0 }}
  >
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

/** Google's approved light theme: white field, 1px #747775 border, #1F1F1F text. */
const LIGHT_THEME = {
  backgroundColor: "#FFFFFF",
  border: "1px solid #747775",
  color: "#1F1F1F",
  fontFamily: "'Google Sans', 'IBM Plex Sans', sans-serif",
  fontSize: 14,
  fontWeight: 500,
  lineHeight: "20px",
  padding: "12px",
} as const;

type Props = {
  onSignIn: () => void;
  disabled?: boolean;
  /** Override only when the screen's verb differs (e.g. "Continue with Google"). */
  label?: string;
  className?: string;
};

export function GoogleSignInButton({
  onSignIn,
  disabled = false,
  label = "Sign in with Google",
  className = "",
}: Props) {
  return (
    <button
      type="button"
      onClick={onSignIn}
      disabled={disabled}
      className={`flex w-full items-center justify-center transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      style={LIGHT_THEME}
    >
      <span className="flex items-center" style={{ gap: 10 }}>
        {GOOGLE_G_LOGO}
        <span>{label}</span>
      </span>
    </button>
  );
}
