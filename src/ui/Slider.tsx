interface SliderProps {
  id: string;
  label: string;
  min: number;
  max: number;
  value: number;
  valueText: string;
  onChange: (value: number) => void;
}

export function Slider({ id, label, min, max, value, valueText, onChange }: SliderProps) {
  return (
    <div className="slider">
      <label htmlFor={id}>
        {label} <output htmlFor={id}>{valueText}</output>
      </label>
      <input id={id} type="range" min={min} max={max} value={value} aria-valuetext={valueText} onChange={(event) => onChange(Number(event.target.value))} />
    </div>
  );
}
