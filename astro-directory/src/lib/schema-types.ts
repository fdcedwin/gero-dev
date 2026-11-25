/**
 * schema.org LocalBusiness subtypes a category may map to (`schemaType` in categories.yaml).
 * Kept as an allow-list so a typo fails the build instead of shipping an unknown type.
 * Full list: https://schema.org/LocalBusiness#subtypes. Add more here as needed.
 */
export const LOCAL_BUSINESS_TYPES = [
  "LocalBusiness",
  // Food & drink
  "FoodEstablishment",
  "Restaurant",
  "CafeOrCoffeeShop",
  "Bakery",
  "BarOrPub",
  "FastFoodRestaurant",
  "IceCreamShop",
  "Winery",
  "Brewery",
  // Health & beauty
  "HealthAndBeautyBusiness",
  "BeautySalon",
  "HairSalon",
  "NailSalon",
  "DaySpa",
  "ExerciseGym",
  "MedicalBusiness",
  "Dentist",
  "Physician",
  "Pharmacy",
  // Trades & home
  "HomeAndConstructionBusiness",
  "Plumber",
  "Electrician",
  "HVACBusiness",
  "RoofingContractor",
  "GeneralContractor",
  "HousePainter",
  "Locksmith",
  "MovingCompany",
  // Accommodation
  "LodgingBusiness",
  "Hotel",
  "Motel",
  "BedAndBreakfast",
  "Campground",
  // Shopping
  "Store",
  "ClothingStore",
  "SportingGoodsStore",
  "HardwareStore",
  "GroceryStore",
  "BookStore",
  "Florist",
  "PetStore",
  "AutoPartsStore",
  // Other services
  "AutomotiveBusiness",
  "AutoRepair",
  "ProfessionalService",
  "LegalService",
  "AccountingService",
  "FinancialService",
  "RealEstateAgent",
  "ChildCare",
  "EntertainmentBusiness",
  "SportsActivityLocation",
  "TravelAgency",
] as const;

export type LocalBusinessType = (typeof LOCAL_BUSINESS_TYPES)[number];

interface CategoryTypeInfo {
  schemaType?: LocalBusinessType | undefined;
  parentId?: string | undefined;
}

/**
 * The schema.org type for a business: its primary category's `schemaType`, else the nearest
 * parent category's, else plain LocalBusiness.
 */
export function resolveSchemaType(
  primaryCategoryId: string | undefined,
  lookup: (id: string) => CategoryTypeInfo | undefined,
): LocalBusinessType {
  const seen = new Set<string>();
  let id = primaryCategoryId;
  while (id && !seen.has(id)) {
    seen.add(id);
    const category = lookup(id);
    if (category?.schemaType) return category.schemaType;
    id = category?.parentId;
  }
  return "LocalBusiness";
}
