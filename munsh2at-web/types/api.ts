export type PropertyStatus = "available" | "sold_out";

export type SalesContact = {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
};

export type SoldFeedback = {
  buyer_name: string;
  rating: number | null;
  comment: string | null;
  rated_at: string | null;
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
  sold_feedback?: SoldFeedback | null;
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
  client_rating?: number | null;
  client_feedback?: string | null;
  client_rated_at?: string | null;
  contacted_at?: string | null;
  closed_at?: string | null;
  created_at?: string | null;
};

export type SalesDashboardSummary = {
  new_leads: number;
  in_progress_leads: number;
  sold_leads: number;
  lost_leads: number;
  available_properties: number;
  sold_value: number;
  commission_value: number;
  conversion_rate: number;
  average_ticket: number;
};

export type SalesPipelineSummary = {
  new: number;
  in_progress: number;
  sold: number;
  lost: number;
};

export type SalesDashboardLead = {
  id: number;
  client_name: string;
  property_title: string | null;
  assigned_sales_name: string | null;
  status: string;
  contacted_at: string | null;
  created_at: string | null;
};

export type SalesDashboardSale = {
  id: number;
  client_name: string;
  property_title: string | null;
  assigned_sales_name: string | null;
  sale_amount: number;
  commission_value: number;
  closed_at: string | null;
};

export type SalesDashboardClosingPoint = {
  label: string;
  value: number;
};

export type SalesDashboardResponse = {
  summary: SalesDashboardSummary;
  pipeline: SalesPipelineSummary;
  grouped_deals: {
    new: SalesWorkspaceDeal[];
    in_progress: SalesWorkspaceDeal[];
    sold: SalesWorkspaceDeal[];
    lost: SalesWorkspaceDeal[];
  };
  inquiries: SalesWorkspaceDeal[];
  recent_sales: SalesDashboardSale[];
  monthly_closings: SalesDashboardClosingPoint[];
  property_activity: SalesWorkspaceActivity[];
  properties: SalesWorkspaceProperty[];
};

export type SalesWorkspaceDeal = {
  id: number;
  client_name: string;
  client_phone: string;
  property_title: string | null;
  property_price: number;
  assigned_sales_name: string | null;
  status: string;
  sale_amount: number;
  commission_value: number;
  contacted_at: string | null;
  closed_at: string | null;
  created_at: string | null;
};

export type SalesWorkspaceActivity = {
  id: number;
  event_type: string;
  property_title: string | null;
  visitor_name: string | null;
  visitor_phone: string | null;
  happened_at: string | null;
  meta: Record<string, string | number | boolean | null>;
};

export type SalesWorkspaceProperty = {
  id: number;
  title: string;
  price: number;
  location: string | null;
  status: string;
  sales_name: string | null;
  broker_name?: string | null;
  created_at: string | null;
};

export type SalesActivityFeedResponse = {
  property_activity: SalesWorkspaceActivity[];
};

export type SalesPropertiesListResponse = {
  properties: SalesWorkspaceProperty[];
};

export type SalesMonthlySummaryResponse = {
  period: {
    month: string;
    label: string;
    start_at: string;
    end_at: string;
    generated_at: string;
  };
  summary: {
    new_inquiries: number;
    moved_in_progress: number;
    sold_count: number;
    sold_value: number;
    lost_count: number;
    apartments_added: number;
    property_views: number;
    inquiry_submissions: number;
  };
  highlights: string[];
  new_deals: SalesWorkspaceDeal[];
  closings: SalesWorkspaceDeal[];
  losses: SalesWorkspaceDeal[];
  status_changes: Array<{
    id: number;
    client_name: string | null;
    property_title: string | null;
    actor_name: string | null;
    from_status: string | null;
    to_status: string | null;
    changed_at: string | null;
  }>;
  activity_breakdown: {
    property_viewed: number;
    property_link_visited: number;
    inquiry_opened: number;
    inquiry_submitted: number;
  };
  properties_added: Array<{
    id: number;
    title: string;
    location: string | null;
    price: number;
    sales_name: string | null;
    created_at: string | null;
  }>;
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  is_active: boolean;
  created_at: string | null;
};
