import { Property, SalesDashboardResponse } from "@/types/api";

export const demoProperties: Property[] = [];

export const demoSalesDashboard: SalesDashboardResponse = {
  summary: {
    new_leads: 0,
    in_progress_leads: 0,
    sold_leads: 0,
    lost_leads: 0,
    available_properties: 0,
    sold_value: 0,
    commission_value: 0,
    conversion_rate: 0,
    average_ticket: 0,
  },
  pipeline: {
    new: 0,
    in_progress: 0,
    sold: 0,
    lost: 0,
  },
  grouped_deals: {
    new: [],
    in_progress: [],
    sold: [],
    lost: [],
  },
  inquiries: [],
  recent_sales: [],
  monthly_closings: [],
  property_activity: [],
  properties: [],
};
