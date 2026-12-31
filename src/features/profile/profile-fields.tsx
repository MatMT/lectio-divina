import { LARGE_TEXT_AGE, MAX_NAME } from "./profile-store";

type ProfileFieldsProps = {
  name: string;
  age: string;
  onName: (value: string) => void;
  onAge: (value: string) => void;
};

export function ProfileFields({ name, age, onName, onAge }: ProfileFieldsProps) {
  return (
    <>
      <div>
        <label htmlFor="profile-name" className="mb-2 block text-[0.9375rem] text-muted">
          ¿Cómo te llamas?
        </label>
        <input
          id="profile-name"
          value={name}
          maxLength={MAX_NAME}
          autoComplete="given-name"
          autoCapitalize="words"
          onChange={(event) => onName(event.target.value)}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="profile-age" className="mb-2 block text-[0.9375rem] text-muted">
          Edad
        </label>
        <input
          id="profile-age"
          value={age}
          inputMode="numeric"
          maxLength={3}
          autoComplete="off"
          aria-describedby="profile-age-hint"
          onChange={(event) => onAge(event.target.value)}
          className="field"
        />
        <p id="profile-age-hint" className="reading mt-2 text-[0.9375rem] text-muted">
          Desde los {LARGE_TEXT_AGE}, la letra empieza más grande.
        </p>
      </div>
    </>
  );
}
