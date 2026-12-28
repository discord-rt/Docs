import { Chat, Message, Pressable } from "./chat";

/** The message that the example in the guide to components sends. */
export function WelcomeCard() {
  return (
    <Chat>
      <Message>
        <div className="max-w-md rounded-md border border-line border-l-4 border-l-[#57f287] p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold">Welcome, Ann</p>
              <p className="mt-1">Good to have you here.</p>
            </div>
            <span aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center rounded-md bg-maize text-2xl font-bold text-aubergine">A</span>
          </div>
          <hr className="my-4 border-line" />
          <div className="flex items-center justify-between gap-4">
            <p>Ready?</p>
            <Pressable look="success">Start</Pressable>
          </div>
        </div>
        <details className="mt-2 max-w-md rounded-md border border-line px-4 py-3">
          <summary className="cursor-pointer font-semibold">Rules</summary>
          <p className="mt-2">Be kind.</p>
        </details>
      </Message>
    </Chat>
  );
}
