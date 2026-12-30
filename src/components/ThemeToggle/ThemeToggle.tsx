import { useId } from "react";
import { Check, ChevronDown, Monitor, Moon, Sun } from "lucide-react";
import { useThemeMenu } from "../../hooks/use-theme-menu";
import type { ThemePreference } from "../../utils/portfolio-types";
import "./theme-toggle.css";

const themes = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

type ThemeToggleProps = {
  preference: ThemePreference;
  onChange: (preference: ThemePreference) => void;
  compact?: boolean;
};

export function ThemeToggle({ preference, onChange, compact = false }: ThemeToggleProps) {
  const { open, setOpen, pickerRef, triggerRef, startTriggerPress, toggleFromTrigger } = useThemeMenu();
  const menuId = useId();
  const selected = themes.find((theme) => theme.value === preference)!;
  const Icon = selected.icon;

  return (
    <div
      className={compact ? "header-theme theme-picker" : "theme-picker"}
      ref={pickerRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        className="theme-toggle"
        type="button"
        ref={triggerRef}
        aria-label={`Color theme: ${selected.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onPointerDown={startTriggerPress}
        onClick={toggleFromTrigger}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <Icon size={16} aria-hidden="true" />
        <span>{selected.label}</span>
        <ChevronDown className="theme-caret" size={14} aria-hidden="true" />
      </button>
      {open && (
        <div
          className="theme-menu"
          id={menuId}
          role="menu"
          aria-label="Color theme"
          onKeyDown={(event) => {
            if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
            const index = options.findIndex((option) => option === document.activeElement);
            const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1
              : (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
            options[next]?.focus();
          }}
        >
          {themes.map(({ value, label, icon: OptionIcon }) => (
            <button
              className="theme-option"
              key={value}
              type="button"
              role="menuitemradio"
              aria-checked={preference === value}
              tabIndex={-1}
              onClick={() => {
                onChange(value);
                setOpen(false);
                triggerRef.current?.focus();
              }}
            >
              <OptionIcon size={17} aria-hidden="true" />
              <span>{label}</span>
              {preference === value && <Check className="theme-check" size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
