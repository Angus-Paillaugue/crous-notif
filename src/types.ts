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

type MealType = 'matin' | 'midi' | 'soir';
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
  }[]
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

export interface Config {
  restaurantId: number;
  type: MealType;
  inDays?: number;
  ntfy?: {
    host: string;
    topic: string;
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
      }
    }[];
    email?: string;
    telephone?: string;
    zone: string;
    ispmr: boolean;
    paiment: string[];
    access: string[];
    ouvert: boolean;
    actif: boolean;
  }
}
