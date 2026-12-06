export const CONSTRUCTION_IMAGES = {
  hero: "/images/construction/hero-site.jpg",
  excavator: "/images/construction/excavator.jpg",
  jcb: "/images/construction/jcb-machinery.jpg",
  towerCrane: "/images/construction/tower-crane.jpg",
  skyscraper: "/images/construction/skyscraper.jpg",
  workers: "/images/construction/workers.jpg",
  concrete: "/images/construction/concrete.jpg",
  steel: "/images/construction/steel.jpg",
  architecture: "/images/construction/architecture.jpg",
  aerial: "/images/construction/aerial.jpg",
  cement: "/images/construction/cement.jpg",
  bricks: "/images/construction/bricks.jpg",
  sand: "/images/construction/sand-aggregate.jpg",
  electrical: "/images/construction/electrical.jpg",
} as const;

export const PROJECT_PHOTO_OPTIONS = [
  { label: "Commercial Skyscraper", url: CONSTRUCTION_IMAGES.skyscraper },
  { label: "Tower Crane Active Site", url: CONSTRUCTION_IMAGES.towerCrane },
  { label: "JCB Backhoe Loader", url: CONSTRUCTION_IMAGES.jcb },
  { label: "Excavator Earthworks", url: CONSTRUCTION_IMAGES.excavator },
  { label: "Structural Steel & Rebar", url: CONSTRUCTION_IMAGES.steel },
  { label: "Concrete Foundation", url: CONSTRUCTION_IMAGES.concrete },
  { label: "Aerial Mega-Project", url: CONSTRUCTION_IMAGES.aerial },
  { label: "Architectural Facade", url: CONSTRUCTION_IMAGES.architecture },
] as const;

export const MATERIAL_CATEGORIES = [
  "Cement",
  "Sand",
  "Steel",
  "Bricks",
  "Aggregates",
  "Electrical",
  "Plumbing",
  "Other",
] as const;

export const EXPENSE_CATEGORIES = [
  "Materials",
  "Labour",
  "Equipment & Machinery",
  "Permits & Legal",
  "Subcontractor",
  "Logistics",
  "Utilities",
  "Other",
] as const;

export const ACCOUNT_TYPES = [
  "Contractor",
  "Builder",
  "Engineer",
  "Business Owner",
] as const;
