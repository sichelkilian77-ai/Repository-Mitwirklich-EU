import { useState, type KeyboardEvent } from "react";
import { Check, Plus } from "lucide-react";
import { MAX_CUSTOM_TAG_LENGTH, MAX_PROFILE_TAGS } from "../data/tags";

type TagPickerProps = {
  label: string;
  selected: string[];
  options: readonly string[];
  onChange: (next: string[]) => void;
  helpText?: string;
};

const cleanTag = (value: string) => value.trim().replace(/\s+/g, " ");

export function TagPicker({ label, selected, options, onChange, helpText }: TagPickerProps) {
  const [draft, setDraft] = useState("");

  const toggle = (tag: string) => {
    const existing = selected.some((item) => item.toLocaleLowerCase("de-DE") === tag.toLocaleLowerCase("de-DE"));
    if (existing) {
      onChange(selected.filter((item) => item.toLocaleLowerCase("de-DE") !== tag.toLocaleLowerCase("de-DE")));
    } else if (selected.length < MAX_PROFILE_TAGS) {
      onChange([...selected, tag]);
    }
  };

  const addTag = () => {
    const value = cleanTag(draft);
    if (!value || value.length > MAX_CUSTOM_TAG_LENGTH || selected.length >= MAX_PROFILE_TAGS) return;
    if (!selected.some((item) => item.toLocaleLowerCase("de-DE") === value.toLocaleLowerCase("de-DE"))) {
      onChange([...selected, value]);
    }
    setDraft("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addTag();
    }
  };

  const visibleOptions = [...new Set([...options, ...selected])];

  return <div className="form-choice-group tag-picker">
    <strong>{label}</strong>
    {helpText && <small>{helpText}</small>}
    <div className="choice-chips">
      {visibleOptions.map((item) => {
        const active = selected.some((value) => value.toLocaleLowerCase("de-DE") === item.toLocaleLowerCase("de-DE"));
        return <button
          key={item}
          type="button"
          className={active ? "selected" : ""}
          aria-pressed={active}
          onClick={() => toggle(item)}
        >{active && <Check size={13} />}{item}</button>;
      })}
    </div>
    <div className="tag-picker-add">
      <input
        value={draft}
        maxLength={MAX_CUSTOM_TAG_LENGTH}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Eigenes Stichwort hinzufügen"
        aria-label={label + ": eigenes Stichwort"}
      />
      <button
        type="button"
        className="tag-picker-add-button"
        onClick={addTag}
        disabled={!cleanTag(draft) || selected.length >= MAX_PROFILE_TAGS}
      ><Plus size={14} /> Hinzufügen</button>
    </div>
    <small className="tag-picker-count">{selected.length} von maximal {MAX_PROFILE_TAGS} ausgewählt. Eigene Begriffe sind möglich.</small>
  </div>;
}
