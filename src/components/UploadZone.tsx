import React, { useCallback, useRef, useState } from "react";
import { Upload, ImageIcon, X } from "lucide-react";

interface UploadZoneProps {
  onImageSelected: (file: File) => void;
  preview: string | null;
  onClear: () => void;
  disabled: boolean;
}

export default function UploadZone({ onImageSelected, preview, onClear, disabled }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      onImageSelected(file);
    },
    [onImageSelected]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile, disabled]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      e.target.value = "";
    },
    [handleFile]
  );

  if (preview) {
    return (
      <div className="relative group rounded-2xl overflow-hidden border-2 border-stone-200 shadow-inner bg-stone-50">
        <img
          src={preview}
          alt="Uploaded artwork"
          className="w-full max-h-[480px] object-contain"
        />
        {!disabled && (
          <button
            onClick={onClear}
            className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-stone-600 hover:text-red-600 hover:bg-red-50 rounded-full p-2 shadow-md transition-all duration-200 opacity-0 group-hover:opacity-100"
            aria-label="Remove image"
          >
            <X size={18} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-5 py-16 px-8 min-h-[280px]
        ${isDragging
          ? "border-amber-400 bg-amber-50 scale-[1.01]"
          : "border-stone-300 bg-stone-50/60 hover:border-amber-400 hover:bg-amber-50/40"
        }
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
        disabled={disabled}
      />

      <div className={`rounded-full p-5 transition-all duration-300 ${isDragging ? "bg-amber-100" : "bg-stone-100"}`}>
        {isDragging ? (
          <ImageIcon size={36} className="text-amber-500" />
        ) : (
          <Upload size={36} className="text-stone-400" />
        )}
      </div>

      <div className="text-center">
        <p className="text-stone-700 font-semibold text-base mb-1">
          {isDragging ? "Release to upload your artwork" : "Drop your artwork here"}
        </p>
        <p className="text-stone-400 text-sm">
          or <span className="text-amber-600 font-medium underline underline-offset-2">browse to upload</span>
        </p>
        <p className="text-stone-300 text-xs mt-3">Supports JPG, PNG, WEBP, GIF</p>
      </div>
    </div>
  );
}
