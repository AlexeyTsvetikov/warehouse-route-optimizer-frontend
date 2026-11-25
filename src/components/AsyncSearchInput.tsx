import { useEffect, useState } from 'react';

export interface SearchOption {
    value: string;
    label: string;
    subLabel?: string;
}

interface AsyncSearchInputProps {
    id: string;
    value: string;
    onChange: (value: string) => void;
    loadOptions: (query: string) => Promise<SearchOption[]>;
    placeholder?: string;
    disabled?: boolean;
    required?: boolean;
    ariaLabel?: string;
}

export function AsyncSearchInput({
                                     id,
                                     value,
                                     onChange,
                                     loadOptions,
                                     placeholder = 'Начните вводить...',
                                     disabled = false,
                                     required = false,
                                     ariaLabel,
                                 }: AsyncSearchInputProps) {
    const [inputText, setInputText] = useState(value);
    const [isSelected, setIsSelected] = useState(Boolean(value));
    const [options, setOptions] = useState<SearchOption[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (!value) {
            setInputText('');
            setIsSelected(false);
        } else if (inputText === '') {
            setInputText(value);
            setIsSelected(true);
        }
    }, [value]);

    useEffect(() => {
        const trimmed = inputText.trim();
        if (!trimmed || isSelected) {
            setOptions([]);
            return;
        }

        const timer = setTimeout(() => {
            loadOptions(trimmed)
                .then((res) => {
                    setOptions(res);
                    setIsOpen(true);
                })
                .catch(() => setOptions([]));
        }, 300);

        return () => clearTimeout(timer);
    }, [inputText, isSelected, loadOptions]);

    const handleSelect = (opt: SearchOption) => {
        setInputText(opt.subLabel ? `${opt.label} — ${opt.subLabel}` : opt.label);
        setIsSelected(true);
        onChange(opt.value);
        setIsOpen(false);
    };

    return (
        <div className="position-relative">
            <input
                type="text"
                id={id}
                className="form-control"
                value={inputText}
                onChange={(e) => {
                    const next = e.target.value;
                    setInputText(next);
                    setIsSelected(false);
                    onChange(next);
                }}
                onFocus={() => options.length > 0 && setIsOpen(true)}
                onBlur={() => setTimeout(() => setIsOpen(false), 150)}
                placeholder={placeholder}
                autoComplete="off"
                disabled={disabled}
                required={required}
                aria-label={ariaLabel}
            />

            {isOpen && options.length > 0 && (
                <ul
                    className="list-group position-absolute w-100 shadow-sm"
                    style={{ zIndex: 1000, maxHeight: '220px', overflowY: 'auto' }}
                >
                    {options.map((opt) => (
                        <li
                            key={opt.value}
                            className="list-group-item list-group-item-action"
                            style={{ cursor: 'pointer' }}
                            onMouseDown={() => handleSelect(opt)}
                        >
                            <strong>{opt.label}</strong>
                            {opt.subLabel && <span className="text-muted"> — {opt.subLabel}</span>}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
