type CloudinaryLoaderProps = {
  src: string;
  width: number;
  quality?: number;
};

type CloudinaryWidth = 800 | 1600;

export function isCloudinaryImage(src: string): boolean {
  try {
    const url = new URL(src);

    return (
      url.hostname === "res.cloudinary.com" &&
      url.pathname.includes("/image/upload/")
    );
  } catch {
    return false;
  }
}

export function getCloudinaryImageUrl(
  src: string,
  width: CloudinaryWidth,
): string {
  if (!isCloudinaryImage(src)) return src;

  try {
    const url = new URL(src);

    const uploadPath = "/image/upload/";
    const uploadIndex = url.pathname.indexOf(uploadPath);

    if (uploadIndex === -1) return src;

    const pathAfterUpload = url.pathname.slice(
      uploadIndex + uploadPath.length,
    );

    // Only transform standard versioned Cloudinary upload URLs.
    if (!/^v\d+\//.test(pathAfterUpload)) return src;

    url.pathname =
      url.pathname.slice(0, uploadIndex + uploadPath.length) +
      `c_limit,w_${width}/q_auto/f_auto/` +
      pathAfterUpload;

    return url.toString();
  } catch {
    return src;
  }
}

export function cloudinaryImageLoader({
  src,
  width,
}: CloudinaryLoaderProps): string {
  const optimizedWidth: CloudinaryWidth =
    width > 900 ? 1600 : 800;

  return getCloudinaryImageUrl(src, optimizedWidth);
}