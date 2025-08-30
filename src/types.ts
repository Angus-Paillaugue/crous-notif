import { NotificationIntegrations } from "./integrations/notification/types.js";

interface Dish {
  code: number;
  libelle: string;
  ordre: number;
}

interface MenuItemCategory {
  code: number;
  libelle: string;
  ordre: number;
  plats: Dish[];
}

type MealType = "matin" | "midi" | "soir";
export interface MenuItem {
  code: number;
  type: MealType;
  categories: MenuItemCategory[];
}

export interface DailyMenuAPISuccess {
  success: true;
  data: {
    code: number;
    date: string; // YYYY-MM-DD
    repas: MenuItem[];
  }[];
}

export interface MealItem {
  success: true;
  data: {
    code: number;
    libelle: string;
  }[];
}

export interface APIError {
  success: false;
  message: string;
}
export type RestaurantId = number;
export interface Config {
  restaurant: {
    time_to_send?: string;
    in_days: number;
    meal_type: MealType;
    id: RestaurantId[];
  };
  app: {
    timezone: string;
    log_level: "debug" | "info" | "warn" | "error";
    integrations: {
      notification: NotificationIntegrations;
    };
  };
}

export interface RestaurantInfo {
  success: true;
  data: {
    code: number;
    region: {
      code: number;
      libelle: string;
    };
    type: {
      code: number;
      libelle: string;
    };
    nom: string;
    adresse: string;
    longitude: number;
    latitude: number;
    horaires: string[];
    jours_ouvert: {
      jour: string;
      ouverture: {
        matin: boolean;
        midi: boolean;
        soir: boolean;
      };
    }[];
    email?: string;
    telephone?: string;
    zone: string;
    ispmr: boolean;
    paiment: string[];
    access: string[];
    ouvert: boolean;
    actif: boolean;
  };
}
