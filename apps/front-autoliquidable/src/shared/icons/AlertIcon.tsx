const AlertIcon = ({ className }: { className?: string }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="27"
        height="27"
        fill="none"
        viewBox="0 0 27 27"
        className={className}
    >
        <path
            fill="#FF3534"
            d="M13.449 8.524a1.572 1.572 0 1 0 0-3.144 1.572 1.572 0 0 0 0 3.144"
        ></path>
        <path
            stroke="#FF3534"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3.453"
            d="M13.45 19.568V10.58"
        ></path>
        <path
            stroke="#FF3534"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.929"
            d="M13.449 25.933c6.895 0 12.484-5.59 12.484-12.484S20.343.963 13.449.963.965 6.554.965 13.448s5.59 12.485 12.484 12.485"
        ></path>
    </svg>
);

export default AlertIcon;
