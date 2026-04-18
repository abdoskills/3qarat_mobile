export type PropertyStatus = "available" | "sold_out";

export type SalesContact = {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
};

export type Property = {
  id: number;
  title: string;
  price: number;
  location: string | null;
  area: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  garage: number | null;
  description: string | null;
  status: PropertyStatus;
  cover_image: string | null;
  image_urls: string[];
  sales_contact: SalesContact | null;
};

export type LeadResponse = {
  id: number;
  client_name: string;
  client_phone: string;
  client_note: string | null;
  property_id: number;
  property_title: string | null;
  assigned_to: number | null;
  assigned_sales_name: string | null;
  assigned_sales_phone: string | null;
  status: string;
};
