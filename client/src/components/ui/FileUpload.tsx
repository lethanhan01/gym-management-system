import {
  useState,
  useRef,
  type DragEvent,
  type ChangeEvent,
  forwardRef,
} from 'react'
import { UploadCloud, X, Image as ImageIcon, CheckCircle2 } from 'lucide-react'
import { Button } from './Button'
import { ProgressBar } from './ProgressBar'
import { cn } from '@/lib/utils'
import { useFormField } from './form-field-context'

export interface FileUploadProps {
  value?: File | string | null
  onChange?: (file: File | null) => void
  accept?: string
  maxSizeMB?: number
  variant?: 'dropzone' | 'avatar' | 'compact'
  placeholder?: string
  helperText?: string
  disabled?: boolean
  loading?: boolean
  progress?: number
  error?: boolean | string
  className?: string
}

export const FileUpload = forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      value,
      onChange,
      accept = 'image/*',
      maxSizeMB = 5,
      variant = 'dropzone',
      placeholder = 'Kéo thả tệp vào đây hoặc nhấn để chọn',
      helperText,
      disabled = false,
      loading = false,
      progress,
      error,
      className,
    },
    ref
  ) => {
    const formField = useFormField()
    const inputRef = useRef<HTMLInputElement>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [previewUrl, setPreviewUrl] = useState<string | null>(() => {
      if (typeof value === 'string') return value
      if (value instanceof File) return URL.createObjectURL(value)
      return null
    })
    const [fileError, setFileError] = useState<string | null>(null)

    const effectiveDisabled = disabled || formField?.disabled || loading
    const effectiveError = error || fileError || formField?.error

    function handleFile(file: File | null) {
      if (!file) {
        setPreviewUrl(null)
        setFileError(null)
        onChange?.(null)
        return
      }

      if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
        setFileError(`Kích thước tệp vượt quá ${maxSizeMB}MB`)
        return
      }

      setFileError(null)
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file)
        setPreviewUrl(url)
      } else {
        setPreviewUrl(null)
      }

      onChange?.(file)
    }

    function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
      const file = e.target.files?.[0] ?? null
      handleFile(file)
    }

    function handleDragOver(e: DragEvent<HTMLDivElement>) {
      e.preventDefault()
      if (effectiveDisabled) return
      setIsDragging(true)
    }

    function handleDragLeave(e: DragEvent<HTMLDivElement>) {
      e.preventDefault()
      setIsDragging(false)
    }

    function handleDrop(e: DragEvent<HTMLDivElement>) {
      e.preventDefault()
      setIsDragging(false)
      if (effectiveDisabled) return
      const file = e.dataTransfer.files?.[0] ?? null
      handleFile(file)
    }

    function handleClear(e: React.MouseEvent) {
      e.stopPropagation()
      if (inputRef.current) inputRef.current.value = ''
      handleFile(null)
    }

    // Avatar mode
    if (variant === 'avatar') {
      return (
        <div ref={ref} className={cn('flex items-center gap-4', className)}>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            disabled={effectiveDisabled}
            onChange={handleInputChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={effectiveDisabled}
            onClick={() => !effectiveDisabled && inputRef.current?.click()}
            aria-label="Chọn ảnh đại diện"
            className={cn(
              'group relative flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-line-default bg-surface-sunken transition-all p-0',
              'hover:border-action-accent hover:bg-surface-card-hover',
              effectiveError && 'border-status-danger-border',
              effectiveDisabled && 'pointer-events-none opacity-40'
            )}
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Avatar preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon size={24} className="text-fg-dim group-hover:text-fg-primary" />
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-surface-overlay/70 opacity-0 transition-opacity group-hover:opacity-100">
              <UploadCloud size={20} className="text-fg-primary" />
            </div>
          </button>

          <div className="flex flex-col gap-1.5">
            <Button
              type="button"
              variant="outline-white"
              size="sm"
              disabled={effectiveDisabled}
              onClick={() => inputRef.current?.click()}
            >
              Chọn ảnh đại diện
            </Button>
            {helperText && <p className="text-xs text-fg-dim">{helperText}</p>}
            {effectiveError && typeof effectiveError === 'string' && (
              <p className="text-xs text-status-danger-fg font-medium">{effectiveError}</p>
            )}
          </div>
        </div>
      )
    }

    // Dropzone mode
    return (
      <div ref={ref} className={cn('w-full space-y-2', className)}>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          disabled={effectiveDisabled}
          onChange={handleInputChange}
          className="hidden"
        />

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line-default bg-surface-sunken p-6 text-center transition-all duration-150',
            'hover:border-line-accent-subtle hover:bg-surface-card-hover',
            isDragging && 'border-action-accent bg-action-accent-soft ring-2 ring-action-accent/30',
            effectiveError && 'border-status-danger-border bg-status-danger-bg',
            effectiveDisabled && 'pointer-events-none opacity-40 cursor-not-allowed'
          )}
        >
          {previewUrl ? (
            <div className="relative flex flex-col items-center gap-3">
              <div className="relative h-28 w-28 overflow-hidden rounded-xl border border-line-subtle shadow-md">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-surface-overlay/80 text-fg-primary hover:bg-status-danger-solid hover:text-fg-on-solid transition-colors"
                  aria-label="Xóa ảnh"
                >
                  <X size={14} />
                </button>
              </div>
              <button
                type="button"
                disabled={effectiveDisabled}
                onClick={() => !effectiveDisabled && inputRef.current?.click()}
                className="text-xs text-action-accent font-medium flex items-center gap-1 bg-transparent border-0 cursor-pointer hover:underline"
              >
                <CheckCircle2 size={13} /> Nhấn hoặc kéo thả để thay đổi tệp
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={effectiveDisabled}
              onClick={() => !effectiveDisabled && inputRef.current?.click()}
              className="w-full flex flex-col items-center gap-2 bg-transparent border-0 cursor-pointer p-0 text-center"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-card-hover text-action-accent group-hover:scale-105 transition-transform">
                <UploadCloud size={24} />
              </div>
              <div>
                <p className="text-sm font-semibold text-fg-primary">{placeholder}</p>
                <p className="mt-1 text-xs text-fg-dim">
                  {helperText ?? `Tối đa ${maxSizeMB}MB (Hỗ trợ PNG, JPG, WEBP)`}
                </p>
              </div>
            </button>
          )}

          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-surface-overlay/80 backdrop-blur-sm p-4">
              <span className="mb-2 text-xs font-semibold text-fg-primary">Đang tải lên...</span>
              <ProgressBar
                value={progress ?? 50}
                tone="primary"
                className="w-48 max-w-full"
              />
            </div>
          )}
        </div>

        {effectiveError && typeof effectiveError === 'string' && (
          <p className="text-xs text-status-danger-fg font-medium">{effectiveError}</p>
        )}
      </div>
    )
  }
)
FileUpload.displayName = 'FileUpload'
