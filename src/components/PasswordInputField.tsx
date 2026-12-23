import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';

interface PasswordInputFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  name?: string;
  id?: string;
  autoComplete?: string;
  disabled?: boolean;
  helperText?: string;
  showIcon?: boolean;
  className?: string;
}

export const PasswordInputField: React.FC<PasswordInputFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = 'Nhập mật khẩu',
  required = false,
  name,
  id,
  autoComplete = 'current-password',
  disabled = false,
  helperText,
  showIcon = true,
  className = '',
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full">
      {label && (
        <div className="flex items-center justify-between mb-1">
          <label className="block text-[11px] font-semibold text-slate-700">
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
        </div>
      )}

      <div className="relative">
        {showIcon && (
          <Lock className="w-4 h-4 absolute left-3 top-3 text-[#2563EB] pointer-events-none" />
        )}

        <input
          id={id}
          name={name}
          type={showPassword ? 'text' : 'password'}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          className={`w-full ${
            showIcon ? 'pl-9' : 'pl-3'
          } pr-9 py-2.5 border border-sky-200 rounded-lg focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-200 text-xs placeholder:text-slate-400 bg-white ${className}`}
        />

        <button
          type="button"
          onClick={() => setShowPassword(prev => !prev)}
          className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          tabIndex={-1}
        >
          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {/* Ràng buộc: luôn luôn có phần hiện lên những gì đang nhập */}
      {value ? (
        <div className="mt-1.5 px-2.5 py-1.5 bg-amber-50/80 border border-amber-200/80 rounded-lg text-xs text-amber-950 flex items-center justify-between animate-in fade-in duration-150 shadow-2xs">
          <div className="flex items-center gap-1.5 truncate">
            <span className="text-[11px] text-slate-500 font-medium shrink-0">
              Đang nhập:
            </span>
            <strong className="font-mono text-[#E84A7F] bg-white px-2 py-0.5 rounded-md border border-pink-200/60 shadow-2xs text-xs tracking-wider font-bold truncate">
              {value}
            </strong>
          </div>
          <span className="text-[10px] text-slate-500 font-mono shrink-0 ml-1.5 bg-white/70 px-1.5 py-0.5 rounded">
            {value.length} ký tự
          </span>
        </div>
      ) : helperText ? (
        <p className="text-[10px] text-slate-400 mt-1">{helperText}</p>
      ) : null}
    </div>
  );
};
