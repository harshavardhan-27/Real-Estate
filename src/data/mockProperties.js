import {
  COMPANY_NAME,
  MANAGING_DIRECTOR_NAME,
  HEAD_OFFICE_ADDRESS,
  PRIMARY_CONTACT_PHONE,
  PRIMARY_CONTACT_EMAIL,
  FALLBACK_PROPERTY_IMAGE,
  HERO_SHOWCASE_IMAGE,
  PORTFOLIO_SHOWCASE_IMAGE,
  toWebImageUrl,
  DESTINATION_DEFINITIONS,
  PROPERTY_CATEGORIES,
  SERVICE_CATEGORIES,
  generateSouthIndiaProperties,
  matchesCategoryFilter
} from './propertiesCatalog.js';

export {
  COMPANY_NAME,
  MANAGING_DIRECTOR_NAME,
  HEAD_OFFICE_ADDRESS,
  PRIMARY_CONTACT_PHONE,
  PRIMARY_CONTACT_EMAIL,
  FALLBACK_PROPERTY_IMAGE,
  HERO_SHOWCASE_IMAGE,
  PORTFOLIO_SHOWCASE_IMAGE,
  toWebImageUrl,
  DESTINATION_DEFINITIONS,
  PROPERTY_CATEGORIES,
  SERVICE_CATEGORIES,
  matchesCategoryFilter
};

export const SOUTH_INDIAN_LOCATIONS = DESTINATION_DEFINITIONS.map(d => ({
  city: d.city,
  displayName: d.displayName,
  state: d.state,
  district: d.district,
  label: `${d.displayName}, ${d.state}`,
  region: d.region,
  tagline: d.tagline,
  image: d.image
}));

export const POPULAR_LOCATIONS = SOUTH_INDIAN_LOCATIONS.filter(l =>
  ['Korasavada', 'Hyderabad', 'Vijayawada', 'Visakhapatnam', 'Tirupati', 'Bengaluru', 'Chennai'].includes(l.city)
).map(l => ({
  name: l.displayName,
  city: l.city,
  state: l.state,
  tagline: l.tagline,
  image: l.image
}));

export const TESTIMONIALS = [
  {
    id: 'rev-demo-1',
    name: 'Raghavendra Prasad',
    role: 'Sample Client • Hyderabad',
    rating: 5,
    comment: 'Clear property pricing in Indian Rupees and direct phone guidance on 9347440409.',
    propertyPurchased: 'Sample Residential Inquiry'
  },
  {
    id: 'rev-demo-2',
    name: 'Srinivasulu Naidu',
    role: 'Sample Client • Vijayawada',
    rating: 5,
    comment: 'Clean locality search covering Srikakulam, Vijayawada, Guntur, and Tirupati listings.',
    propertyPurchased: 'Sample Plot Inquiry'
  },
  {
    id: 'rev-demo-3',
    name: 'Kavitha Subramanian',
    role: 'Sample Client • Visakhapatnam',
    rating: 5,
    comment: 'Straightforward comparisons for both sale homes and affordable rental apartments.',
    propertyPurchased: 'Sample Apartment Inquiry'
  }
];

export const INITIAL_PROPERTIES = generateSouthIndiaProperties();
