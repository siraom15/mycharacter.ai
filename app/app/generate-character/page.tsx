import { GenerateCharacter } from "@/components/character/generate-character";

export default function GenerateCharacterPage() {
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">Generate Character</h1>
        <p className="text-ink-2">Generate a new character, then save it to one of your stories or a new one.</p>
      </header>
      <GenerateCharacter />
    </div>
  );
}
