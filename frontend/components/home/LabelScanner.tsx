"use client";

import { useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";

export interface LabelScannerProps {
  className?: string;
}

export const LabelScanner = ({ className }: LabelScannerProps) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState({
    productName: "",
    isNumber: "",
    cmLicenseNumber: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target?.result as string);
        // Simulate OCR extraction
        setTimeout(() => {
          setExtractedData({
            productName: "Stainless Steel Pressure Cooker",
            isNumber: "IS 2347",
            cmLicenseNumber: "CM/L-1234567",
          });
        }, 500);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraCapture = () => {
    // In a real implementation, this would use getUserMedia
    // For demo, we'll just show a placeholder
    setImagePreview("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjRjVGMEUzIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjE2IiBmaWxsPSIjODE3NDVGIg==");
    setExtractedData({
      productName: "LED Bulb 9W",
      isNumber: "IS 16102",
      cmLicenseNumber: "CM/L-7654321",
    });
  };

  const handleSearch = () => {
    // Navigate to standards page with extracted data
    const params = new URLSearchParams();
    if (extractedData.productName) params.set("product", extractedData.productName);
    if (extractedData.isNumber) params.set("is", extractedData.isNumber);
    if (extractedData.cmLicenseNumber) params.set("licence", extractedData.cmLicenseNumber);
    window.location.href = `/standards?${params.toString()}`;
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    setExtractedData({ productName: "", isNumber: "", cmLicenseNumber: "" });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <section
      id="label-scanner"
      className={cn("section-heritage", className)}
      aria-labelledby="scanner-heading"
    >
      {/* Subtle floral motif */}
      <div className="absolute inset-0 floral-motif-subtle" aria-hidden="true" />

      <div className="container-heritage relative z-10">
        <div className="text-center mb-12 md:mb-16">
          <span className="section-label">Label Verification</span>
          <h2 id="scanner-heading" className="section-heading">
            Scan a product label
          </h2>
          <p className="section-description mx-auto mt-4">
            Upload or snap a label photo. OCR suggests the product category, standard number, and licence mark –
            then you confirm or edit each result before checking BIS sources.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          {/* Upload Area */}
          <div className="card-heritage p-6 md:p-8 mb-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left: Image Upload & Preview */}
              <div className="space-y-4">
                <label className="font-label text-sm font-medium text-text-primary block">
                  Product Label Image
                </label>

                {!imagePreview ? (
                  <div className="relative">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileSelect}
                      className="sr-only"
                      id="label-upload"
                      aria-label="Upload product label image"
                    />
                    <label
                      htmlFor="label-upload"
                      className="cursor-pointer block"
                    >
                      <div className="border-2 border-dashed border-border rounded-xl p-12 text-center hover:border-gold hover:bg-gold-pale/50 transition-all duration-300">
                        <svg className="w-12 h-12 mx-auto text-text-muted mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="font-body text-text-secondary mb-1">Drag & drop or click to upload</p>
                        <p className="font-label text-xs text-text-muted">PNG, JPG up to 10MB</p>
                      </div>
                    </label>
                  </div>
                ) : (
                  <div className="relative border border-border rounded-xl overflow-hidden">
                    <img
                      src={imagePreview}
                      alt="Uploaded product label"
                      className="w-full h-auto max-h-64 object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-2 right-2 btn-icon bg-navy/90 text-white hover:bg-navy rounded-full shadow-card"
                      aria-label="Remove image"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}

                {/* Camera Button */}
                {!imagePreview && (
                  <button
                    type="button"
                    onClick={handleCameraCapture}
                    className="btn-outline-terracotta w-full flex items-center justify-center gap-2"
                    aria-label="Capture with camera"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Capture with camera</span>
                  </button>
                )}
              </div>

              {/* Right: Extracted Information */}
              <div className="space-y-4">
                <label className="font-label text-sm font-medium text-text-primary block">
                  Extracted Information (Edit before searching)
                </label>

                <div className="space-y-3">
                  <div>
                    <label htmlFor="product-name" className="label-heritage">Product Name</label>
                    <input
                      id="product-name"
                      type="text"
                      value={extractedData.productName}
                      onChange={(e) => setExtractedData({ ...extractedData, productName: e.target.value })}
                      placeholder="e.g. Stainless Steel Pressure Cooker"
                      className="input-heritage"
                    />
                  </div>

                  <div>
                    <label htmlFor="is-number" className="label-heritage">IS Number</label>
                    <input
                      id="is-number"
                      type="text"
                      value={extractedData.isNumber}
                      onChange={(e) => setExtractedData({ ...extractedData, isNumber: e.target.value })}
                      placeholder="e.g. IS 2347"
                      className="input-heritage"
                    />
                  </div>

                  <div>
                    <label htmlFor="cm-license" className="label-heritage">CM/L Licence Number</label>
                    <input
                      id="cm-license"
                      type="text"
                      value={extractedData.cmLicenseNumber}
                      onChange={(e) => setExtractedData({ ...extractedData, cmLicenseNumber: e.target.value })}
                      placeholder="e.g. CM/L-1234567"
                      className="input-heritage"
                    />
                  </div>
                </div>

                {/* Search Button */}
                <button
                  type="button"
                  onClick={handleSearch}
                  disabled={!extractedData.productName && !extractedData.isNumber && !extractedData.cmLicenseNumber}
                  className="btn-primary w-full mt-2"
                >
                  Search & Verify →
                </button>
              </div>
            </div>

            {/* Privacy Note */}
            <p className="font-body text-xs text-text-muted text-center mt-6 pt-4 border-t border-border/50">
              Privacy note: label photographs are processed in memory and are not retained on the server.
            </p>
          </div>

          {/* Demo Notice */}
          <p className="font-label text-[10px] text-text-muted text-center">
            Demo interface — OCR and verification require backend integration
          </p>
        </div>
      </div>
    </section>
  );
};

LabelScanner.displayName = "LabelScanner";