import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Button } from './Button';

interface ImageUploadProps {
  id: string;
  label: string;
  currentImageUrl: string | null;
  onFileSelect: (base64DataUrl: string | null) => void;
  aspectRatio?: 'square' | 'portrait' | 'landscape' | 'auto';
  disabled?: boolean;
  containerClassName?: string;
  placeholderIcon?: React.ReactNode;
  altText?: string;
}

export const ImageUpload = ({
  id,
  label,
  currentImageUrl,
  onFileSelect,
  aspectRatio = 'square',
  disabled = false,
  containerClassName = '',
  placeholderIcon = <i className="fas fa-image text-4xl text-gray-400"></i>,
  altText = "Vista previa de imagen"
}: ImageUploadProps): JSX.Element => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImageUrl);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPreviewUrl(currentImageUrl);
  }, [currentImageUrl]);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Por favor, selecciona un archivo de imagen válido.');
        onFileSelect(null); // Clear any previous selection
        setPreviewUrl(null); // Clear preview
        return;
      }
      // Max file size (e.g., 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('El archivo es demasiado grande (máx. 5MB).');
        onFileSelect(null);
        setPreviewUrl(null);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64DataUrl = reader.result as string;
        setPreviewUrl(base64DataUrl);
        onFileSelect(base64DataUrl);
      };
      reader.onerror = () => {
        setError('Error al leer el archivo.');
        onFileSelect(null);
        setPreviewUrl(null);
      }
      reader.readAsDataURL(file);
    } else {
      // No file selected, could happen if user cancels file dialog
      // If there was a currentImageUrl and it wasn't from a previous file selection in this session,
      // we might want to keep it. For simplicity now, if user cancels, we treat it as no selection.
      // This behavior is fine if the parent component correctly supplies `currentImageUrl`.
    }
  }, [onFileSelect]);

  const handleSelectClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleRemoveClick = useCallback(() => {
    setError(null);
    setPreviewUrl(null);
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Reset file input
    }
  }, [onFileSelect]);

  const aspectRatioClasses = {
    square: 'aspect-square',
    portrait: 'aspect-[3/4]',
    landscape: 'aspect-video',
    auto: '',
  };

  return (
    <div className={`mb-4 ${containerClassName}`}>
      {label && (
        <label htmlFor={`${id}-button`} className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <div className="flex flex-col items-center space-y-3">
        <div
          className={`w-full max-w-xs sm:max-w-sm md:max-w-md ${aspectRatioClasses[aspectRatio]} rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 group transition-all hover:border-blue-500`}
        >
          {previewUrl ? (
            <img src={previewUrl} alt={altText} className="object-contain w-full h-full" />
          ) : (
            <div className="text-center p-4">{placeholderIcon}</div>
          )}
        </div>
        <div className="flex space-x-2">
          <Button
            id={`${id}-button`}
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleSelectClick}
            disabled={disabled}
            leftIcon={<i className="fas fa-upload mr-1"></i>}
          >
            {previewUrl ? 'Cambiar Imagen' : 'Seleccionar Imagen'}
          </Button>
          {previewUrl && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemoveClick}
              disabled={disabled}
              className="text-red-600 hover:text-red-700"
              leftIcon={<i className="fas fa-trash-alt mr-1"></i>}
            >
              Eliminar
            </Button>
          )}
        </div>
        <input
          type="file"
          id={id}
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
          disabled={disabled}
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
};
