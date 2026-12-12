import type { Attachment, Vehicle } from "@prisma/client";
import { fail } from "@/lib/server/http";
import { attachmentJson } from "@/lib/server/attachments";

export const CATEGORIES = ["small_car", "mid_sized_car", "suv", "luxury", "corporate_group"];

/** Full record shape (create / update / show / activate / deactivate). */
export function vehicleJson(v: Vehicle, alwaysFeatured = false, gallery: Attachment[] = []) {
  const hasImage = alwaysFeatured || Boolean(v.featuredThumbnail || v.featuredOriginal);
  return {
    id: v.id,
    name: v.name,
    slug: v.slug,
    make: v.make,
    model: v.model,
    year: v.year,
    category: v.category,
    transmission: v.transmission,
    fuel_type: v.fuelType,
    seats: v.seats,
    engine: v.engine,
    max_speed: v.maxSpeed,
    location: v.location,
    insurance: v.insurance,
    keyless_entry: v.keylessEntry,
    gps: v.gps,
    rear_camera: v.rearCamera,
    description: v.description,
    daily_rate_per_day: v.dailyRate,
    weekly_rate_per_day: v.weeklyRate,
    monthly_rate_per_day: v.monthlyRate,
    featured_image: hasImage
      ? { id: v.featuredImageId, thumbnail_url: v.featuredThumbnail, original_image_url: v.featuredOriginal }
      : {},
    gallery: gallery.map(attachmentJson),
    units: v.units,
    available: v.available,
    is_active: v.isActive,
    created_at: v.createdAt.toISOString(),
  };
}

/** Public index shape. */
export function vehiclePublicJson(v: Vehicle, images: string[]) {
  const image = v.featuredThumbnail || v.featuredOriginal || null;
  return {
    id: v.id,
    make: v.make,
    model: v.model,
    year: v.year,
    slug: v.slug,
    category: v.category,
    price_per_day: v.dailyRate,
    price_per_week: v.weeklyRate,
    price_per_month: v.monthlyRate,
    location: v.location,
    image_url: image,
    images,
    description: v.description || null,
    features: [
      v.keylessEntry ? "Keyless entry" : null,
      v.gps ? "GPS" : null,
      v.rearCamera ? "Rear camera" : null,
    ].filter((x): x is string => x !== null),
    available: v.available && v.units > 0,
    seats: v.seats,
    transmission: v.transmission,
    fuel_type: v.fuelType,
    units_available: v.units,
    created_at: v.createdAt.toISOString(),
  };
}

type Parsed = { data: Record<string, unknown> } | { error: ReturnType<typeof fail> };

const str = (x: unknown) => (typeof x === "string" ? x.trim() : "");
const numOrNull = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : null);

/** Validate create/update payloads (identical shape). Returns Prisma data. */
export function parseVehicleBody(b: Record<string, unknown>): Parsed {
  const name = str(b.name);
  const slug = str(b.slug);
  const make = str(b.make);
  const model = str(b.model);
  if (!name || !slug || !make || !model) return { error: fail("name, slug, make and model are required.", 422) };
  if (!CATEGORIES.includes(str(b.category))) return { error: fail("Invalid category.", 422) };
  if (!str(b.transmission) || !str(b.fuel_type) || !str(b.location)) {
    return { error: fail("transmission, fuel_type and location are required.", 422) };
  }
  if (typeof b.seats !== "number" || b.seats < 1) return { error: fail("seats must be a positive number.", 422) };
  if (typeof b.daily_rate_per_day !== "number" || b.daily_rate_per_day < 0) {
    return { error: fail("daily_rate_per_day must be a number.", 422) };
  }
  if (typeof b.units !== "number" || b.units < 0) return { error: fail("units must be a number.", 422) };

  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const imageOk = (u: unknown) =>
    u === undefined || u === "" || (typeof u === "string" && !!cloud && u.startsWith(`https://res.cloudinary.com/${cloud}/`));

  const fi = b.featured_image && typeof b.featured_image === "object" ? (b.featured_image as Record<string, unknown>) : {};
  if (!imageOk(fi.thumbnail_url) || !imageOk(fi.original_image_url)) {
    return { error: fail("Images must be uploaded through Cloudinary.", 422) };
  }
  const hasFi = typeof fi.thumbnail_url === "string" || typeof fi.original_image_url === "string";

  const data: Record<string, unknown> = {
    name,
    slug,
    make,
    model,
    category: str(b.category),
    transmission: str(b.transmission),
    fuelType: str(b.fuel_type),
    seats: b.seats,
    engine: numOrNull(b.engine),
    maxSpeed: numOrNull(b.max_speed),
    location: str(b.location),
    insurance: str(b.insurance),
    keylessEntry: Boolean(b.keyless_entry),
    gps: Boolean(b.gps),
    rearCamera: Boolean(b.rear_camera),
    description: typeof b.description === "string" ? b.description : "",
    dailyRate: b.daily_rate_per_day,
    weeklyRate: numOrNull(b.weekly_rate_per_day),
    monthlyRate: numOrNull(b.monthly_rate_per_day),
    units: b.units,
    available: Boolean(b.available),
    isActive: Boolean(b.is_active),
  };
  if (hasFi) {
    data.featuredImageId = typeof fi.id === "number" ? fi.id : null;
    data.featuredThumbnail = str(fi.thumbnail_url);
    data.featuredOriginal = str(fi.original_image_url);
  }
  return { data };
}
