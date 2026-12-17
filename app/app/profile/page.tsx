import AccountForm from "./account-form";

export default function Account() {
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">Profile</h1>
        <p className="text-ink-2">This is how others will see you on the site.</p>
      </header>
      <AccountForm />
    </div>
  );
}
