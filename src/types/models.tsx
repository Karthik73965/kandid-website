export interface SearchableProduct {
    code: string;
    gender: string;
    inWishlist: boolean;
    name: string;
    visuals: ProductVisual[];
    description: string;
    available: boolean | null;
    brand: string;
    sellingPrice: number;
    mrp: number;
    category: string;
    subCategory: string;
    material: string;
    color: string;
    colorName: string;
    occasion: string;
    sleeve: string | null;
    fit: string | null;
    fitType: string | null;
    pattern: string | null;
    neckline: string | null;
    closure: string | null;
    closureType: string | null;
    riseStyle: string | null;
    style: string;
    aesthetic: string | null;
    trend: string | null;
    active: boolean;
}
interface DeliveryPartner {
    phone: number;
    name: string;
}
export interface CustomerOrder {
    id: string;
    customerPhone: number;
    created: string;
    modified: string;
    type: 'TRY_AND_BUY' | 'STANDARD';
    items: OrderProduct[];
    deliveryPartner: DeliveryPartner;
    status:
        | 'PENDING'
        | 'PLACED'
        | 'RECEIVED'
        | 'PACKED'
        | 'ON_THE_WAY'
        | 'DELIVERED'
        | 'CANCELLED';
    paymentLink: string;
    paymentMethod: 'CASH_ON_DELIVERY' | 'PREPAID';
    paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED';
    bankRefNumber: string;
    comment: string;
    billAmount: number;
    isReturned: boolean;
    returnedAt: string | null;
    isRefunded: boolean;
    refundedAt: string | null;
    isDelivered: boolean;
    deliveredAt: string | null;
    isPickedUp: boolean;
    isCancelled: boolean;
    customerName: string;
    line1: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    nickname: string;
    phone: string;
    latitude: number;
    longitude: number;
}

export interface OrderProduct {
    itemId: number;
    returned: boolean;
    orderId: number;
    customerPhone: string;
    sku: string;
    productCode: string;
    name: string;
    description: string;
    brand: string;
    visuals: Array<{
        id: number;
        type: string;
        dataURL: string;
    }>;
    pricePaid: number;
    mrp: number;
    color: string;
    quantity: number;
}

export interface CustomerAddress {
    id?: number | null;
    customerName: string;
    line1: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    nickname: string;
    phone: string;
    latitude: number;
    longitude: number;
    created?: string | null;
    modified?: string | null;
}

export interface CartProduct {
    id: number;
    customerPhone: number;
    sku: string;
    quantity: number;
    productCode: string;
    name: string;
    description: string;
    brand: string;
    visuals: Array<{
        id: number;
        type: string;
        dataURL: string;
    }>;
    sellingPrice: number;
    mrp: number;
    color: string;
    similarSizes: [{ sku: string; availableStock: number }];
    availableStock: number;
}

interface ProductVisual {
    id: number;
    type: string;
    dataURL: string;
}

interface Filters {
    [key: string]: { [key: string]: number };
}

export interface ProductsResponse {
    products: SearchableProduct[];
    filters: Filters;
    total: number;
}

interface ProductColor {
    productCode: string;
    colorCode: string;
    color: string | null;
}

export interface Inventory {
    sku: string;
    size: string;
    productCode: string;
    availableStock: number;
}

export interface Brand {
    id: number;
    displayName: string;
    description: string;
    fullName: string;
    logoUrl: string;
    officeAddress: string;
    storeAddress: string;
    gstId: string;
    website: string;
}

export interface Product {
    code: string;
    name: string;
    inWishlist: boolean;
    description: string;
    active: boolean;
    available: boolean;
    brand: Brand;
    visuals: ProductVisual[];
    sellingPrice: number;
    discounts?: Discount[] | null;
    mrp: number;
    category: string;
    subCategory: string;
    inventory: Inventory[];
    material: string;
    color: string;
    colorCode: string | null;
    colors: ProductColor[];
    occasion: string;
    sleeve: string;
    fit: string;
    fitType: string;
    pattern: string;
    neckline: string;
    closure: string;
    closureType: string;
    riseStyle: string;
    style: string;
    aesthetic: string;
    trend: string;
}

interface Discount {
    id: number;
    productCode: string;
    discountedPrice: number;
    discountedFrom: string;
    discountedTo: string;
}
