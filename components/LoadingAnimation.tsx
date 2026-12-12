type LoadingAnimationProps = {
  message?: string;
  type?: "document" | "chat";
};

export default function LoadingAnimation({
  message = "Loading...",
  type = "document",
}: LoadingAnimationProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 py-10 h-full">
      {/* Animated icon */}
      <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-light-bg dark:bg-second-background">
        {type === "document" ? (
          <svg
            viewBox="0 0 24 24"
            className="h-10 w-10 text-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 2.75h8l5 5V21a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3.75a1 1 0 0 1 1-1Z" />
            <path d="M14 3v5h5M8 13h8M8 17h5" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="h-10 w-10 text-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
          </svg>
        )}

        {/* Animated indicator */}
        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-foreground">
          <span className="h-2 w-2 animate-ping rounded-full bg-white" />
        </span>
      </div>

      {/* Loading text */}
      <div className="flex flex-col items-center gap-2">
        <p className="text-sm font-medium text-foreground">{message}</p>

        {/* Animated loading dots */}
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-description [animation-delay:0ms]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-description [animation-delay:150ms]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-description [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}
