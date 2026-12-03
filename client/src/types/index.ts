export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  message?: string;
  data: {
    user: User;
    token: string;
    token_type: string;
    expires_in: number;
  };
}

export interface Project {
  id: number;
  user_id: number;
  name: string;
  location?: string | null;
  client_name?: string | null;
  description?: string | null;
  status: 'draft' | 'active' | 'completed';
  rabs_count?: number;
  rabs?: Rab[];
  created_at?: string;
  updated_at?: string;
}

export interface Rab {
  id: number;
  project_id: number;
  name: string;
  period_start?: string | null;
  period_end?: string | null;
  notes?: string | null;
  status: 'draft' | 'approved' | 'archived';
  categories?: RabCategory[];
  categories_count?: number;
  total?: number;
  created_at?: string;
  updated_at?: string;
}

export interface RabCategory {
  id: number;
  rab_id: number;
  name: string;
  sort_order: number;
  items?: RabItem[];
  items_count?: number;
  total?: number;
}

export interface RabItem {
  id: number;
  rab_category_id: number;
  name: string;
  unit: string;
  volume: number | string;
  unit_price: number | string;
  notes?: string | null;
  subtotal?: number;
}
