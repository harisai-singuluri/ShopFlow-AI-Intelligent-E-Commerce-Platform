import { APP_CONFIG } from "@/lib/config";
import { ApiError } from "@/types/api";
import type {
  PageResponse,
  Product,
  ProductListParams,
  ProductRequest,
} from "@/types/product";

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

function createSeedProducts(): Product[] {
  return [
    {
      id: "p1000000-0000-4000-8000-000000000001",
      sku: "AUD-WH1000-BLK",
      name: "Studio Wireless Noise-Canceling Headphones",
      description:
        "Over-ear acoustic headphones with adaptive active noise cancellation, 40-hour battery life, multipoint Bluetooth 5.4, and memory-foam ear cushions crafted for long listening sessions.",
      price: 299.0,
      availableQuantity: 34,
      createdAt: daysAgo(28),
      updatedAt: daysAgo(2),
    },
    {
      id: "p1000000-0000-4000-8000-000000000002",
      sku: "KEY-MECH75-SLV",
      name: "Tactile 75% Aluminum Mechanical Keyboard",
      description:
        "CNC-machined anodized aluminum chassis, hot-swappable tactile switches, PBT dye-sub keycaps, gasket mount acoustics, and USB-C / wireless dual connectivity.",
      price: 179.5,
      availableQuantity: 18,
      createdAt: daysAgo(24),
      updatedAt: daysAgo(4),
    },
    {
      id: "p1000000-0000-4000-8000-000000000003",
      sku: "DESK-LAMP-WHT",
      name: "Architect LED Desk Lamp with Dimmer",
      description:
        "Flicker-free high-CRI task lighting with a counterbalanced matte aluminum arm, stepless color temperature adjustment (2700K–6500K), and weighted base.",
      price: 119.0,
      availableQuantity: 4,
      createdAt: daysAgo(21),
      updatedAt: daysAgo(1),
    },
    {
      id: "p1000000-0000-4000-8000-000000000004",
      sku: "MON-4K27-PRO",
      name: "27-Inch 4K IPS Reference Monitor",
      description:
        "Factory-calibrated 99% DCI-P3 color gamut, HDR400 brightness, 90W USB-C single-cable power delivery, and ergonomic tilt-pivot-swivel stand.",
      price: 549.99,
      availableQuantity: 11,
      createdAt: daysAgo(18),
      updatedAt: daysAgo(3),
    },
    {
      id: "p1000000-0000-4000-8000-000000000005",
      sku: "BAG-COMMUTE-NVY",
      name: "Weatherproof 20L Everyday Backpack",
      description:
        "Abrasion-resistant ballistic nylon shell with a suspended 16-inch laptop sleeve, quick-access tech organizer, magnetic sternum strap, and luggage pass-through.",
      price: 145.0,
      availableQuantity: 27,
      createdAt: daysAgo(16),
      updatedAt: daysAgo(5),
    },
    {
      id: "p1000000-0000-4000-8000-000000000006",
      sku: "MUG-CERAMIC-STN",
      name: "Insulated Ceramic Travel Tumbler (16 oz)",
      description:
        "Double-wall vacuum stainless exterior paired with a true-taste ceramic interior coating and leakproof 360-degree flip lid that keeps coffee hot for 6 hours.",
      price: 38.0,
      availableQuantity: 62,
      createdAt: daysAgo(14),
      updatedAt: daysAgo(6),
    },
    {
      id: "p1000000-0000-4000-8000-000000000007",
      sku: "CAM-WEB4K-GRY",
      name: "4K Auto-Frame Streaming Webcam",
      description:
        "Sony STARVIS sensor delivers crisp video in low light with dual beamforming microphones, privacy shutter, and magnetic monitor mount.",
      price: 159.0,
      availableQuantity: 3,
      createdAt: daysAgo(11),
      updatedAt: daysAgo(2),
    },
    {
      id: "p1000000-0000-4000-8000-000000000008",
      sku: "HUB-TB4-DOCK",
      name: "Thunderbolt 4 12-in-1 Desktop Dock",
      description:
        "Supports dual 4K displays at 60Hz, 96W host charging, 2.5GbE Ethernet, SD 4.0 card reader, and six high-speed USB ports in a compact enclosure.",
      price: 249.0,
      availableQuantity: 0,
      createdAt: daysAgo(9),
      updatedAt: daysAgo(1),
    },
    {
      id: "p1000000-0000-4000-8000-000000000009",
      sku: "PWR-GAN140-WHT",
      name: "140W GaN Three-Port Fast Charger",
      description:
        "Compact gallium nitride wall adapter capable of charging a flagship laptop, tablet, and phone simultaneously with intelligent thermal management.",
      price: 79.0,
      availableQuantity: 45,
      createdAt: daysAgo(7),
      updatedAt: daysAgo(2),
    },
    {
      id: "p1000000-0000-4000-8000-000000000010",
      sku: "MAT-WOOL-CHCL",
      name: "Merino Felt & Leather Desk Mat",
      description:
        "Large 900×400mm workspace pad blending soft charcoal merino wool felt with full-grain vegetable-tanned leather accents and anti-slip base.",
      price: 68.0,
      availableQuantity: 22,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(3),
    },
    {
      id: "p1000000-0000-4000-8000-000000000011",
      sku: "SPK-MINI-SAGE",
      name: "Compact Reference Bluetooth Speaker",
      description:
        "Balanced room-filling acoustics with passive bass radiators, IP67 dust and water resistance, 16-hour playback, and stereo pairing.",
      price: 129.0,
      availableQuantity: 5,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(1),
    },
    {
      id: "p1000000-0000-4000-8000-000000000012",
      sku: "SSD-NVME2TB-PRO",
      name: "Portable 2TB USB4 NVMe SSD",
      description:
        "Pocket-sized solid-state drive hitting up to 3,800 MB/s read speeds inside a ribbed aluminum heatsink shell with 3-meter drop protection.",
      price: 219.99,
      availableQuantity: 14,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  ];
}

function readProducts(): Product[] {
  if (typeof window === "undefined") {
    return createSeedProducts();
  }
  const raw = window.localStorage.getItem(APP_CONFIG.storageKeys.demoProducts);
  if (!raw) {
    const seed = createSeedProducts();
    window.localStorage.setItem(APP_CONFIG.storageKeys.demoProducts, JSON.stringify(seed));
    return seed;
  }
  try {
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed) ? parsed : createSeedProducts();
  } catch {
    const seed = createSeedProducts();
    window.localStorage.setItem(APP_CONFIG.storageKeys.demoProducts, JSON.stringify(seed));
    return seed;
  }
}

function writeProducts(items: Product[]): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(APP_CONFIG.storageKeys.demoProducts, JSON.stringify(items));
  }
}

function wait(ms = 180): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function sortItems(items: Product[], sort?: string): Product[] {
  const [field = "createdAt", direction = "desc"] = (sort ?? "createdAt,desc").split(",");
  const factor = direction.toLowerCase() === "asc" ? 1 : -1;

  return [...items].sort((a, b) => {
    switch (field) {
      case "price":
        return (a.price - b.price) * factor;
      case "name":
        return a.name.localeCompare(b.name) * factor;
      case "availableQuantity":
        return (a.availableQuantity - b.availableQuantity) * factor;
      case "sku":
        return a.sku.localeCompare(b.sku) * factor;
      default:
        return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * factor;
    }
  });
}

export const demoProductsStore = {
  async list(params: ProductListParams = {}): Promise<PageResponse<Product>> {
    await wait(140);
    const page = Math.max(0, params.page ?? 0);
    const size = Math.max(1, params.size ?? 20);
    const sorted = sortItems(readProducts(), params.sort);
    const totalElements = sorted.length;
    const totalPages = Math.max(1, Math.ceil(totalElements / size));
    const start = page * size;
    const content = sorted.slice(start, start + size);

    return {
      content,
      totalElements,
      totalPages,
      number: page,
      size,
      first: page === 0,
      last: page >= totalPages - 1,
      empty: content.length === 0,
    };
  },

  async getById(id: string): Promise<Product> {
    await wait(120);
    const found = readProducts().find((item) => item.id === id);
    if (!found) {
      throw new ApiError({
        message: `Product not found with id: ${id}`,
        status: 404,
        code: "RESOURCE_NOT_FOUND",
      });
    }
    return structuredClone(found);
  },

  async create(request: ProductRequest): Promise<Product> {
    await wait(220);
    const normalizedSku = request.sku.trim().toUpperCase();
    const items = readProducts();
    if (items.some((item) => item.sku === normalizedSku)) {
      throw new ApiError({
        message: `Product already exists with SKU: ${normalizedSku}`,
        status: 409,
        code: "PRODUCT_ALREADY_EXISTS",
      });
    }
    const now = new Date().toISOString();
    const product: Product = {
      id: makeId(),
      sku: normalizedSku,
      name: request.name.trim(),
      description: request.description?.trim() || null,
      price: Number(request.price),
      availableQuantity: Math.trunc(Number(request.availableQuantity)),
      createdAt: now,
      updatedAt: now,
    };
    items.unshift(product);
    writeProducts(items);
    return structuredClone(product);
  },

  async update(id: string, request: ProductRequest): Promise<Product> {
    await wait(220);
    const normalizedSku = request.sku.trim().toUpperCase();
    const items = readProducts();
    const target = items.find((item) => item.id === id);
    if (!target) {
      throw new ApiError({
        message: `Product not found with id: ${id}`,
        status: 404,
        code: "RESOURCE_NOT_FOUND",
      });
    }
    if (items.some((item) => item.id !== id && item.sku === normalizedSku)) {
      throw new ApiError({
        message: `Product already exists with SKU: ${normalizedSku}`,
        status: 409,
        code: "PRODUCT_ALREADY_EXISTS",
      });
    }
    target.sku = normalizedSku;
    target.name = request.name.trim();
    target.description = request.description?.trim() || null;
    target.price = Number(request.price);
    target.availableQuantity = Math.trunc(Number(request.availableQuantity));
    target.updatedAt = new Date().toISOString();
    writeProducts(items);
    return structuredClone(target);
  },

  async remove(id: string): Promise<void> {
    await wait(180);
    const items = readProducts();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new ApiError({
        message: `Product not found with id: ${id}`,
        status: 404,
        code: "RESOURCE_NOT_FOUND",
      });
    }
    items.splice(index, 1);
    writeProducts(items);
  },

  reset(): void {
    writeProducts(createSeedProducts());
  },
};
