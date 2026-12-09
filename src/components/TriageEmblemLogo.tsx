import React from 'react';

interface TriageEmblemLogoProps {
  className?: string;
}

export const TriageEmblemLogo: React.FC<TriageEmblemLogoProps> = ({
  className = 'w-9 h-9',
}) => {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="medflowClinicalBg" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F2952" />
          <stop offset="100%" stopColor="#07122B" />
        </linearGradient>
        <linearGradient id="medflowClinicalAccent" x1="12" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>

      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="11"
        fill="url(#medflowClinicalBg)"
        stroke="#0EA5E9"
        strokeOpacity="0.4"
        strokeWidth="1.25"
      />

      {/* Sleek Clinical Shield */}
      <path
        d="M24 8.5L37 13.6V23.4C37 31.6 31.5 38.4 24 41.2C16.5 38.4 11 31.6 11 23.4V13.6L24 8.5Z"
        fill="#0B152C"
        stroke="#1E3A6D"
        strokeWidth="1.25"
      />

      {/* Medical Cross */}
      <path
        d="M21.75 15.5C21.75 14.9477 22.1977 14.5 22.75 14.5H25.25C25.8023 14.5 26.25 14.9477 26.25 15.5V21.75H32.5C33.0523 21.75 33.5 22.1977 33.5 22.75V25.25C33.5 25.8023 33.0523 26.25 32.5 26.25H26.25V32.5C26.25 33.0523 25.8023 33.5 25.25 33.5H22.75C22.1977 33.5 21.75 33.0523 21.75 32.5V26.25H15.5C14.9477 26.25 14.5 25.8023 14.5 25.25V22.75C14.5 22.1977 14.9477 21.75 15.5 21.75H21.75V15.5Z"
        fill="url(#medflowClinicalAccent)"
        fillOpacity="0.9"
      />

      {/* Vital ECG Pulse Line */}
      <path
        d="M12.5 24H17.5L19.6 19.2L22.5 29.4L25.4 20.6L27.6 25.8L29.4 24H35.5"
        stroke="#F8FAFC"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
