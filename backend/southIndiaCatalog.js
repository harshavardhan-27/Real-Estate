// ============================================================================
// ARUNODAYA LUXURY REAL ESTATE | Backend Catalog Generator Adapter
// Imports canonical 21-Destination, 84-Property data with local /assets/ paths
// ============================================================================

import {
  generateSouthIndiaProperties,
  HEAD_OFFICE_ADDRESS,
  PRIMARY_CONTACT_PHONE,
  PRIMARY_CONTACT_EMAIL,
  MANAGING_DIRECTOR_NAME
} from '../src/data/propertiesCatalog.js';

export {
  HEAD_OFFICE_ADDRESS,
  PRIMARY_CONTACT_PHONE,
  PRIMARY_CONTACT_EMAIL,
  MANAGING_DIRECTOR_NAME
};

export function generateSouthIndiaCatalog() {
  return generateSouthIndiaProperties().map(item => ({
    id: item.id,
    title: item.title,
    description: item.description,
    price: item.price,
    status: item.status,
    property_type: item.propertyType,
    location: item.location,
    address: item.address,
    state: item.state,
    district: item.district,
    city: item.city,
    mandal: item.mandal,
    locality: item.locality,
    street_area: item.streetArea || '',
    pin_code: item.pinCode || '',
    latitude: null,
    longitude: null,
    furnishing_status: item.furnishingStatus,
    nearby_landmarks: item.nearbyLandmarks,
    bedrooms: item.bedrooms,
    bathrooms: item.bathrooms,
    area_sqft: item.areaSqFt,
    built_up_area: item.builtUpArea || 0,
    year_built: item.yearBuilt || 2024,
    garage: item.garage || 1,
    lot_size: item.lotSize,
    featured: item.featured ? 1 : 0,
    approval_status: 'Approved',
    agent_id: item.agentId || 'agt-1',
    images: item.images,
    gallery: item.gallery,
    amenities: item.amenities,
    owner_name: item.owner.name,
    owner_agency: item.owner.agency,
    owner_phone: PRIMARY_CONTACT_PHONE,
    owner_email: PRIMARY_CONTACT_EMAIL
  }));
}
