"use client";

import { useState, useRef, useEffect } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui";

export interface LabelScannerProps {
  className?: string;
}

export const LabelScanner = ({ className }: LabelScannerProps) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [barcodeValue, setBarcodeValue] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [extractedData, setExtractedData] = useState({
    productName: "",
    isNumber: "",
    cmLicenseNumber: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const zxingControlsRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => {
      if (zxingControlsRef.current) {
        zxingControlsRef.current.stop();
        zxingControlsRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

  const runOcrExtraction = async (dataUrl: string) => {
    setIsScanning(true);
    setScanError(null);
    try {
      const res = await fetch(`${API_BASE}/api/scan-label`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_base64: dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setScanError(data.detail || "Could not extract label details. You can enter them manually.");
        return;
      }
      setExtractedData({
        productName: [data.brand, data.product_name, data.model_number].filter(Boolean).join(" ").trim(),
        isNumber: data.is_number || "",
        cmLicenseNumber: data.cm_license_number || "",
      });
      if (!data.product_name && !data.is_number && !data.cm_license_number) {
        setScanError("No readable BIS label text found. Please upload a clearer image or enter details manually.");
      }
    } catch {
      setScanError("Unable to reach OCR service. You can enter product details manually.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setScanError("Unsupported file format. Please upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setScanError("Image is too large (max 5 MB).");
      return;
    }
    setScanError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImagePreview(dataUrl);
      runOcrExtraction(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const stopCamera = () => {
    if (zxingControlsRef.current) {
      zxingControlsRef.current.stop();
      zxingControlsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const handleCameraCapture = async () => {
    setScanError(null);
    if (isCameraOpen) {
      stopCamera();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError("Camera is not supported in this browser. Please upload an image instead.");
      return;
    }
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      streamRef.current = stream;
      setIsCameraOpen(true);
      setTimeout(async () => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          try {
            const reader = new BrowserMultiFormatReader();
            const controls = await reader.decodeFromVideoElement(
              videoRef.current,
              (result) => {
                if (result) {
                  setBarcodeValue(result.getText());
                  controls.stop();
                  zxingControlsRef.current = null;
                }
              }
            );
            zxingControlsRef.current = controls;
          } catch {
            // ZXing continuous decode fallback
          }
        }
      }, 50);
    } catch (err: any) {
      if (err?.name === "NotAllowedError") {
        setScanError("Camera permission denied. Please allow camera access in your browser settings.");
      } else if (err?.name === "NotReadableError") {
        setScanError("Camera is already in use by another application.");
      } else {
        setScanError("Camera unavailable. Please upload a product image instead.");
      }
    }
  };

  const captureFrame = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Optional BarcodeDetector if supported by browser
    if (typeof window !== "undefined" && "BarcodeDetector" in window) {
      try {
        const detector = new (window as any).BarcodeDetector();
        const codes = await detector.detect(canvas);
        if (codes?.length > 0) {
          setBarcodeValue(codes[0].rawValue);
        }
      } catch {
        // ignore unsupported barcode format
      }
    }

    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    stopCamera();
    setImagePreview(dataUrl);
    runOcrExtraction(dataUrl);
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

                {scanError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs">
                    {scanError}
                  </div>
                )}
                {barcodeValue && (
                  <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                    <strong>Decoded Barcode/QR:</strong> {barcodeValue}
                    <span className="block text-[11px] text-emerald-700 mt-0.5">
                      Note: A barcode alone is not proof of BIS certification.
                    </span>
                  </div>
                )}
                {isScanning && (
                  <div className="p-2 rounded-lg bg-gold-pale/60 text-xs text-foreground">
                    Extracting label details...
                  </div>
                )}

                {isCameraOpen ? (
                  <div className="space-y-3">
                    <div className="relative rounded-xl overflow-hidden border border-border bg-black">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-64 object-cover"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Button type="button" onClick={captureFrame} className="flex-1">
                        Capture &amp; Extract
                      </Button>
                      <Button type="button" variant="outline" onClick={stopCamera}>
                        Stop Camera
                      </Button>
                    </div>
                  </div>
                ) : !imagePreview ? (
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