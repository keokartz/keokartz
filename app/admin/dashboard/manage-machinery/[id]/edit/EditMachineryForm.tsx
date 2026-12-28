"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type SyntheticEvent,
} from "react";
import { useParams, useRouter } from "next/navigation";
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
  Save,
} from "lucide-react";
import { getCloudinaryImageUrl } from "@/lib/image-optimization";

const categories = [
  { value: "injection-moulding", label: "Injection Moulding" },
  { value: "blow-moulding", label: "Blow Moulding" },
  { value: "pet-blowing", label: "PET Blowing" },
  { value: "auxiliary-equipment", label: "Auxiliary Equipment" },
  { value: "genuine-parts", label: "Genuine Parts" },
];

type Specification = {
  label: string;
  value: string;
};

type Machinery = {
  _id: string;
  name: string;
  price: string;
  category: string;
  image: {
    url: string;
    publicId: string;
  };
  specifications: Specification[];
  status: "available" | "out-of-stock";
};

type FormValues = {
  name: string;
  price: string;
  category: string;
  status: "available" | "out-of-stock";
  specifications: Specification[];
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

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;

// HEIC/HEIF MIME types can vary between browsers and operating systems.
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

export default function EditMachineryForm() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [product, setProduct] = useState<Machinery | null>(null);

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

  const [newImage, setNewImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const [originalValues, setOriginalValues] = useState<FormValues | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        const response = await fetch(`/api/admin/machinery/${id}`, {
          cache: "no-store",
          credentials: "same-origin",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Could not load machinery.");
        }

        if (!active) return;

        const item = result.machinery as Machinery;

        setNewImage(null);

        const initialValues: FormValues = {
          name: item.name,
          price: isValidPrice(item.price) ? item.price : "",
          category: item.category,
          status: item.status,
          specifications: item.specifications.map((spec) => ({
            label: spec.label,
            value: spec.value,
          })),
        };

        setProduct(item);
        setName(initialValues.name);
        setPrice(initialValues.price);
        setCategory(initialValues.category);
        setStatus(initialValues.status);
        setSpecifications(initialValues.specifications);
        setOriginalValues(initialValues);
        setPreview(item.image.url);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load product.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!newImage) return;

    const objectUrl = URL.createObjectURL(newImage);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [newImage]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    setError("");

    const file = event.target.files?.[0];

    if (!file) return;

    if (!isAllowedImage(file)) {
      setError("Please select a JPG, PNG, WebP, HEIC or HEIF image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Image size must be 8 MB or less.");
      event.target.value = "";
      return;
    }

    setNewImage(file);
  }

  function updateSpecification(
    index: number,
    field: keyof Specification,
    value: string,
  ) {
    setSpecifications((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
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
      throw new Error("Could not prepare image upload.");
    }

    const formData = new FormData();

    formData.append("file", file);
    formData.append("api_key", signatureData.apiKey);
    formData.append("timestamp", String(signatureData.timestamp));
    formData.append("folder", signatureData.folder);
    formData.append("signature", signatureData.signature);
    formData.append("allowed_formats", signatureData.allowedFormats);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error?.message || "Image upload failed.");
    }

    if (
      !result.secure_url ||
      !result.public_id?.startsWith("keokartz/machinery/")
    ) {
      throw new Error("Cloudinary returned an invalid image.");
    }

    return {
      url: result.secure_url as string,
      publicId: result.public_id as string,
    };
  }

  const currentValues: FormValues = {
    name,
    price,
    category,
    status,
    specifications,
  };

  const hasChanges =
    originalValues !== null &&
    (newImage !== null ||
      JSON.stringify(currentValues) !== JSON.stringify(originalValues));

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!hasChanges || !product) return;

    if (!isValidPrice(price)) {
      setError("Please enter a valid price using numbers only.");
      return;
    }

    if (
      specifications.some((item) => !item.label.trim() || !item.value.trim())
    ) {
      setError("Please complete all four specifications.");
      return;
    }

    setSaving(true);

    try {
      const image = newImage ? await uploadImage(newImage) : product.image;

      const response = await fetch(`/api/admin/machinery/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          name,
          price,
          category,
          image,
          specifications: specifications.map((spec) => ({
            label: spec.label,
            value: spec.value,
          })),
          status,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update machinery.");
      }

      router.push("/admin/dashboard/manage-machinery");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update machinery.",
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#FF7A00] focus:ring-4 focus:ring-[#FF7A00]/10";

  const labelClass = "block text-sm font-semibold text-[#0B2545]";

  const sectionTitleClass = "font-montserrat text-lg font-bold text-[#0B2545]";

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle size={32} className="animate-spin text-[#FF7A00]" />
          <p className="text-sm font-medium text-slate-500">
            Loading machinery details...
          </p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#F8FAFC] px-5 py-16">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <AlertCircle size={26} className="text-red-500" />
          </div>

          <h2 className="mt-4 font-montserrat text-xl font-bold text-[#0B2545]">
            Machinery Not Found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error || "We couldn't find this machinery item."}
          </p>

          <button
            type="button"
            onClick={() => router.push("/admin/dashboard/manage-machinery")}
            className="mt-6 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0B2545] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#12365f] focus:outline-none focus:ring-4 focus:ring-[#0B2545]/15"
          >
            <ArrowLeft size={16} />
            Back to Machinery
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        {/* Back navigation */}
        <button
          type="button"
          onClick={() => router.push("/admin/dashboard/manage-machinery")}
          className="mb-6 inline-flex cursor-pointer items-center gap-2 rounded-lg text-sm font-semibold text-slate-500 transition hover:text-[#FF7A00] focus:outline-none focus:ring-4 focus:ring-[#FF7A00]/10"
        >
          <ArrowLeft size={17} />
          Back to Machinery
        </button>

        {/* Page heading */}
        <div className="mb-7">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#FF7A00]">
            Machinery Management
          </p>

          <h1 className="font-montserrat text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
            Edit Machinery
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Update the machinery information, specifications and product image.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          {/* Form header */}
          <div className="flex flex-col gap-3 border-b border-slate-100 bg-[#FBFCFE] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B2545]/5">
                <Package size={21} className="text-[#0B2545]" />
              </div>

              <div>
                <h2 className="font-montserrat text-base font-bold text-[#0B2545]">
                  Product Details
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Editing: {product.name}
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              <FileText size={13} />
              Edit Mode
            </span>
          </div>

          <div className="space-y-8 p-5 sm:p-7">
            {/* Product image */}
            <section>
              <div className="mb-4">
                <h2 className={sectionTitleClass}>Product Image</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Your current image is displayed below. Upload a new image if
                  you want to replace it.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
                <div className="relative flex min-h-[220px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC] p-3">
                  {preview ? (
                    newImage && !canPreviewImageInBrowser(newImage) ? (
                      <div className="flex h-56 w-full flex-col items-center justify-center gap-3 rounded-lg bg-slate-100 px-5 text-center">
                        <ImagePlus size={34} className="text-[#FF7A00]" />
                        <div>
                          <p className="text-sm font-semibold text-[#0B2545]">
                            HEIC / HEIF image selected
                          </p>
                          <p className="mt-1 max-w-xs break-all text-xs text-slate-500">
                            {newImage.name}
                          </p>
                          <p className="mt-2 text-xs text-slate-500">
                            Preview may not be supported in this browser. The
                            original file will still be uploaded.
                          </p>
                        </div>
                      </div>
                    ) : (
                     <img
  src={getCloudinaryImageUrl(preview, 800)}
  alt={name || "Machinery image"}
  loading="lazy"
  decoding="async"
  className="h-56 w-full object-contain"
/>
                    )
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <ImagePlus size={34} />
                      <span className="text-sm">No image available</span>
                    </div>
                  )}

                  {newImage && (
                    <button
                      type="button"
                      onClick={() => {
                        setNewImage(null);
                        setPreview(product.image.url);
                      }}
                      className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-4 focus:ring-red-100"
                      aria-label="Cancel image replacement"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>

                <div className="flex flex-col items-start">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50">
                    <UploadCloud size={23} className="text-[#FF7A00]" />
                  </div>

                  <h3 className="mt-3 text-sm font-bold text-[#0B2545]">
                    {newImage ? "New image selected" : "Replace product image"}
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Choose a high-quality image to display this machinery on
                    your website.
                  </p>

                  <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#FF7A00]/30 bg-orange-50 px-4 py-2.5 text-sm font-semibold text-[#D96500] transition hover:border-[#FF7A00] hover:bg-orange-100 focus-within:ring-4 focus-within:ring-[#FF7A00]/10">
                    <ImagePlus size={17} />
                    {newImage ? "Choose Another Image" : "Replace Image"}

                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>

                  <p className="mt-3 text-xs text-slate-400">
                    JPG, PNG, WebP, HEIC or HEIF · Maximum 8 MB
                  </p>

                  {newImage && (
                    <div className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-600">
                      <CheckCircle2 size={14} />
                      New image ready to upload
                    </div>
                  )}
                </div>
              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* Basic information */}
            <section>
              <div className="mb-5">
                <h2 className={sectionTitleClass}>Basic Information</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Update the main details of this machinery.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className={labelClass}>
                  Machinery Name *
                  <input
                    required
                    maxLength={150}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter machinery name"
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  Price *
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    max="999999999999"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    inputMode="decimal"
                    placeholder="Enter price"
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  Category *
                  <select
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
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
                    onChange={(e) =>
                      setStatus(e.target.value as "available" | "out-of-stock")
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
              <div className="mb-5">
                <h2 className={sectionTitleClass}>Specifications</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Update the four specifications displayed for this machinery.
                </p>
              </div>

              <div className="space-y-4">
                {specifications.map((spec, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-200 bg-[#FBFCFE] p-4 sm:p-5"
                  >
                    <div className="mb-4 flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B2545] text-xs font-bold text-white">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <h3 className="text-sm font-bold text-[#0B2545]">
                        Specification {index + 1}
                      </h3>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className={labelClass}>
                        Label
                        <input
                          required
                          maxLength={50}
                          value={spec.label}
                          onChange={(e) =>
                            updateSpecification(index, "label", e.target.value)
                          }
                          placeholder="e.g. Capacity"
                          className={inputClass}
                        />
                      </label>

                      <label className={labelClass}>
                        Value
                        <input
                          required
                          maxLength={100}
                          value={spec.value}
                          onChange={(e) =>
                            updateSpecification(index, "value", e.target.value)
                          }
                          placeholder="e.g. 250 Tons"
                          className={inputClass}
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
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700"
              >
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Change status */}
            {hasChanges && (
              <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3.5">
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0 text-blue-600"
                />
                <div>
                  <p className="text-sm font-semibold text-blue-900">
                    Unsaved changes
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-blue-700">
                    You have made changes to this machinery. Save your changes
                    to update the product.
                  </p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-400">
                Fields marked with * are required.
              </p>

              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    router.push("/admin/dashboard/manage-machinery")
                  }
                  className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !hasChanges}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#FF7A00] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#E96E00] focus:outline-none focus:ring-4 focus:ring-[#FF7A00]/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
