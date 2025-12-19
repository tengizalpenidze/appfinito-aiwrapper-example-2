import { useState, useRef } from "react";
import { Upload, X, FileText, Loader2 } from "lucide-react";
import { processDocumentImage } from "../../utils/documentScanner";

interface DocumentUploadProps {
  onDocumentProcessed: (text: string) => void;
  onClose?: () => void;
}

export function DocumentUpload({ onDocumentProcessed, onClose }: DocumentUploadProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setError(null);
    setIsProcessing(true);
    setProgress(0);
    setProgressMessage("");

    // Create preview
    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);

    try {
      const extractedText = await processDocumentImage(
        file,
        (progressValue, message) => {
          setProgress(progressValue);
          setProgressMessage(message);
        }
      );

      if (extractedText && extractedText.trim().length > 0) {
        onDocumentProcessed(extractedText);
        if (onClose) {
          onClose();
        }
      } else {
        setError('No text could be extracted from the document. Please ensure the image is clear and contains readable text.');
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to process document. Please try again.');
      }
    } finally {
      setIsProcessing(false);
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      if (fileInputRef.current) {
        fileInputRef.current.files = dataTransfer.files;
        handleFileSelect({ target: fileInputRef.current } as any);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Upload Document Photo</h3>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 cursor-pointer"
            disabled={isProcessing}
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          isProcessing
            ? 'border-teal-300 bg-teal-50'
            : 'border-gray-300 hover:border-teal-500 hover:bg-teal-50/50'
        }`}
      >
        {preview && !isProcessing && (
          <div className="mb-4">
            <img
              src={preview}
              alt="Preview"
              className="max-h-48 mx-auto rounded-lg shadow-sm"
            />
          </div>
        )}

        {isProcessing ? (
          <div className="space-y-4">
            <Loader2 className="w-12 h-12 text-teal-600 animate-spin mx-auto" />
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">
                {progressMessage || 'Processing document...'}
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">{Math.round(progress)}%</p>
            </div>
          </div>
        ) : (
          <>
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">
              Drag and drop a photo of your document here, or click to browse
            </p>
            <p className="text-xs text-gray-500 mb-4">
              Supports JPG, PNG, WebP (max 10MB)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="document-upload"
            />
            <label
              htmlFor="document-upload"
              className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Select Photo</span>
            </label>
          </>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      <div className="mt-4 text-xs text-gray-500">
        <p>
          <strong>Tip:</strong> The app will automatically detect and crop the document from your photo,
          then extract the text using OCR. Make sure the document is well-lit and clearly visible.
        </p>
      </div>
    </div>
  );
}
