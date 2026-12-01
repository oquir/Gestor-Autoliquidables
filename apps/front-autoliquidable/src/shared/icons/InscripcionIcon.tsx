const InscripcionIcon = ({ className }: { className?: string }) => {
    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="21"
            viewBox="0 0 22 21"
            fill="transparent"
        >
            <path
                stroke="currentColor"
                strokeMiterlimit="10"
                strokeWidth="0.992"
                d="M20.349 10.192v9.5h-19v-19h9.91"
            ></path>
            <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeMiterlimit="10"
                strokeWidth="0.992"
                d="m11.645 12.266-3.524.654.654-3.524 8.7-8.7 2.87 2.87z"
            ></path>
            <path
                stroke="currentColor"
                strokeMiterlimit="10"
                strokeWidth="0.992"
                d="m15.856 2.314 2.87 2.87"
            ></path>
        </svg>
    );
};

export default InscripcionIcon;
