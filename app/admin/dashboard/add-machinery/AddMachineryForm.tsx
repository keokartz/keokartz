"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type SyntheticEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  LoaderCircle,
  UploadCloud,
  X,
  CheckCircle2,
  AlertCircle,
  Package,
  FileText,
  Plus, // Add this
} from "lucide-react";

const categories = [
  { value: "injection-moulding", label: "Injection Moulding" },
  { value: "blow-moulding", label: "Blow Moulding" },
  { value: "pet-blowing", label: "PET Blowing" },
  { value: "auxiliary-equipment", label: "Auxiliary Equipment" },
  { value: "genuine-parts", label: "Genuine Parts" },
];

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;

// HEIC/HEIF MIME types are not reported consistently by every browser.
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
];

const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "heic", "heif"];
const BROWSER_PREVIEW_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const BROWSER_PREVIEW_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

function getFileExtension(file: File) {
  return file.name.split(".").pop()?.toLowerCase() ?? "";
}

function isAllowedImage(file: File) {
  const extension = getFileExtension(file);

  return (
    ALLOWED_MIME_TYPES.includes(file.type) ||
    ALLOWED_EXTENSIONS.includes(extension)
  );
}

function canPreviewImageInBrowser(file: File) {
  const extension = getFileExtension(file);

  return (
    BROWSER_PREVIEW_MIME_TYPES.includes(file.type) ||
    BROWSER_PREVIEW_EXTENSIONS.includes(extension)
  );
}

function isValidPrice(value: string) {
  return /^\d+(?:\.\d{1,2})?$/.test(value) && Number.isFinite(Number(value));
}

type Specification = {
  label: string;
  value: string;
};

type UploadSignature = {
  success: boolean;
  signature: string;
  timestamp: number;
  folder: string;
  allowedFormats: string;
  cloudName: string;
  apiKey: string;
};

export default function AddMachineryForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<"available" | "out-of-stock">(
    "available",
  );

  const [specifications, setSpecifications] = useState<Specification[]>([
    { label: "", value: "" },
    { label: "", value: "" },
    { label: "", value: "" },
    { label: "", value: "" },
  ]);

  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Create and clean up the image preview URL.
  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  // Reset the form when leaving this page.
  useEffect(() => {
    return () => {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };
  }, []);

  function resetForm() {
    setName("");
    setPrice("");
    setCategory("");
    setStatus("available");

    setSpecifications([
      { label: "", value: "" },
      { label: "", value: "" },
      { label: "", value: "" },
      { label: "", value: "" },
    ]);

    setImage(null);
    setPreview("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleLeavePage() {
    if (isSubmitting) return;

    resetForm();
    router.push("/admin/dashboard");
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    setError("");

    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      setImage(null);
      return;
    }

    if (!isAllowedImage(selectedFile)) {
      setError("Please select a JPG, PNG, WebP, HEIC or HEIF image.");
      event.target.value = "";
      setImage(null);
      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE) {
      setError("Image size must be 8 MB or less.");
      event.target.value = "";
      setImage(null);
      return;
    }

    setImage(selectedFile);
  }

  function updateSpecification(
    index: number,
    field: keyof Specification,
    value: string,
  ) {
    setSpecifications((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  async function uploadImage(file: File) {
    const signatureResponse = await fetch("/api/admin/upload-signature", {
      method: "POST",
      credentials: "same-origin",
    });

    const signatureData = (await signatureResponse.json()) as UploadSignature;

    if (!signatureResponse.ok || !signatureData.success) {
      throw new Error("Could not prepare image upload. Please try again.");
    }

    const uploadData = new FormData();

    uploadData.append("file", file);
    uploadData.append("api_key", signatureData.apiKey);
    uploadData.append("timestamp", String(signatureData.timestamp));
    uploadData.append("folder", signatureData.folder);
    uploadData.append("signature", signatureData.signature);
    uploadData.append("allowed_formats", signatureData.allowedFormats);

    const uploadResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
      {
        method: "POST",
        body: uploadData,
      },
    );

    const uploadedImage = await uploadResponse.json();

    if (!uploadResponse.ok) {
      throw new Error(uploadedImage.error?.message || "Image upload failed.");
    }

    if (
      !uploadedImage.secure_url ||
      !uploadedImage.public_id ||
      !uploadedImage.public_id.startsWith("keokartz/machinery/")
    ) {
      throw new Error("Cloudinary returned an invalid image.");
    }

    return {
      url: uploadedImage.secure_url as string,
      publicId: uploadedImage.public_id as string,
    };
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");

    if (!isValidPrice(price)) {
      setError("Please enter a valid price using numbers only.");
      return;
    }

    if (!image) {
      setError("Please upload a machinery image.");
      return;
    }

    if (!category) {
      setError("Please select a machinery category.");
      return;
    }

    if (
      specifications.some((item) => !item.label.trim() || !item.value.trim())
    ) {
      setError("Please complete all four specifications.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload the image to Cloudinary first.
      const uploadedImage = await uploadImage(image);

      // Save product details and Cloudinary reference in MongoDB.
      const response = await fetch("/api/admin/machinery", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          name,
          price,
          category,
          image: uploadedImage,
          specifications,
          status,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not save machinery.");
      }

      resetForm();

      router.push("/admin/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "mt-2 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#FF7A00] focus:ring-2 focus:ring-[#FF7A00]/10 disabled:cursor-not-allowed disabled:bg-slate-50";

  const labelClass = "block text-sm font-semibold text-[#0B2545]";

  const sectionTitleClass =
    "font-montserrat text-base font-bold text-[#0B2545] sm:text-lg";

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        {/* Back navigation */}
        <div className="mb-7">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleLeavePage}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg text-sm font-medium text-slate-500 transition-colors duration-200 hover:text-[#FF7A00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>
        </div>

        {/* Page heading */}
        <div className="mb-7">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A00]">
            Machinery Management
          </p>

          <h1 className="font-montserrat text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
            Add New Machinery
          </h1>

          <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
            Add product information and upload its image to your catalogue.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          {/* Form introduction */}
          <div className="border-b border-slate-100 bg-[#FBFCFE] px-5 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2.5 text-[#0B2545]">
                <Package size={20} />
              </div>
              <div>
                <h2 className="font-montserrat text-sm font-bold text-[#0B2545]">
                  New Product Details
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Complete the information below to add a product.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-8 p-5 sm:p-7">
            {/* Product image */}
            <section>
              <div className="mb-4">
                <div className="flex items-center gap-2">
                  <ImagePlus size={18} className="text-[#FF7A00]" />
                  <h2 className={sectionTitleClass}>Product Image</h2>
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  Upload a clear image of the machinery.
                </p>
              </div>

              <div className="mt-4">
                {preview ? (
                  <div className="relative max-w-md overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] p-2">
                    {image && canPreviewImageInBrowser(image) ? (
                      <img
                        src={preview}
                        alt="Machinery preview"
                        className="h-56 w-full rounded-lg object-contain sm:h-64"
                      />
                    ) : (
                      <div className="flex h-56 flex-col items-center justify-center gap-3 rounded-lg bg-slate-100 px-5 text-center sm:h-64">
                        <ImagePlus size={34} className="text-[#FF7A00]" />
                        <div>
                          <p className="text-sm font-semibold text-[#0B2545]">
                            HEIC / HEIF image selected
                          </p>
                          <p className="mt-1 max-w-xs break-all text-xs text-slate-500">
                            {image?.name}
                          </p>
                          <p className="mt-2 text-xs text-slate-500">
                            Preview may not be supported in this browser. The
                            original file will still be uploaded.
                          </p>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setImage(null);

                        if (fileInputRef.current) {
                          fileInputRef.current.value = "";
                        }
                      }}
                      className="absolute right-4 top-4 inline-flex cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2"
                      aria-label="Remove image"
                    >
                      <X size={18} />
                    </button>

                    <div className="flex items-center gap-2 border-t border-slate-200 px-2 pt-3">
                      <CheckCircle2 size={16} className="text-emerald-600" />
                      <span className="truncate text-xs font-medium text-slate-600">
                        {image?.name}
                      </span>
                    </div>
                  </div>
                ) : (
                  <label className="group flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#FAFBFD] px-5 py-8 text-center transition-all duration-200 hover:border-[#FF7A00] hover:bg-orange-50/30">
                    <span className="mb-4 rounded-full bg-white p-4 text-[#FF7A00] shadow-sm transition-transform duration-200 group-hover:scale-105">
                      <UploadCloud size={27} />
                    </span>

                    <span className="text-sm font-semibold text-[#0B2545] transition-colors group-hover:text-[#FF7A00]">
                      Click to upload product image
                    </span>

                    <span className="mt-2 text-xs text-slate-400">
                      Choose a JPG, PNG, WebP, HEIC or HEIF image
                    </span>

                    <span className="mt-1 text-xs font-medium text-slate-400">
                      Maximum file size: 8 MB
                    </span>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                )}

                {preview && (
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg text-sm font-semibold text-[#FF7A00] transition-colors hover:text-[#0B2545] focus-within:outline-none focus-within:ring-2 focus-within:ring-[#FF7A00] focus-within:ring-offset-2">
                    <UploadCloud size={17} />
                    Change image
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* Basic information */}
            <section>
              <div className="mb-5 flex items-center gap-2">
                <Package size={18} className="text-[#FF7A00]" />
                <h2 className={sectionTitleClass}>Basic Information</h2>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <label className={labelClass}>
                  Machinery Name *
                  <input
                    required
                    maxLength={150}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. Injection Moulding Machine"
                    className={inputClass}
                    autoComplete="off"
                  />
                </label>

                <label className={labelClass}>
                  Price *
                  <input
                    required
                    type="text"
                    inputMode="decimal"
                    maxLength={15}
                    value={price}
                    onChange={(event) => {
                      const value = event.target.value;

                      if (/^\d*\.?\d{0,2}$/.test(value)) {
                        setPrice(value);
                      }
                    }}
                    placeholder="e.g. 250000"
                    className={inputClass}
                    autoComplete="off"
                  />
                </label>

                <label className={labelClass}>
                  Category *
                  <select
                    required
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="">Select category</option>

                    {categories.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={labelClass}>
                  Availability *
                  <select
                    value={status}
                    onChange={(event) =>
                      setStatus(
                        event.target.value as "available" | "out-of-stock",
                      )
                    }
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="available">Available</option>
                    <option value="out-of-stock">Out of Stock</option>
                  </select>
                </label>
              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* Specifications */}
            <section>
              <div className="mb-5 flex items-center gap-2">
                <FileText size={18} className="text-[#FF7A00]" />
                <h2 className={sectionTitleClass}>Machinery Specifications</h2>
              </div>

              <p className="text-sm text-slate-500">
                Enter exactly four specifications for this machinery.
              </p>

              <div className="mt-5 space-y-4">
                {specifications.map((specification, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-200 bg-[#FAFBFD] p-4 transition-colors duration-200 hover:border-slate-300 sm:p-5"
                  >
                    <div className="mb-4 flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0B2545] text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <p className="text-sm font-semibold text-[#0B2545]">
                        Specification {index + 1}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className={labelClass}>
                        Label
                        <input
                          required
                          maxLength={50}
                          value={specification.label}
                          onChange={(event) =>
                            updateSpecification(
                              index,
                              "label",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. Capacity"
                          className={inputClass}
                          autoComplete="off"
                        />
                      </label>

                      <label className={labelClass}>
                        Value
                        <input
                          required
                          maxLength={100}
                          value={specification.value}
                          onChange={(event) =>
                            updateSpecification(
                              index,
                              "value",
                              event.target.value,
                            )
                          }
                          placeholder="e.g. 250 Tons"
                          className={inputClass}
                          autoComplete="off"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Form actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleLeavePage}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0B2545] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#FF7A00] px-7 py-3 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e96e00] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Adding Machinery...
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    Add Machinery
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        <div className="h-6" />
      </div>
    </div>
  );
}
