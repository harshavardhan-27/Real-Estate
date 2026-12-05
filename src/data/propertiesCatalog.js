// ============================================================================
// ARUNODAYA LUXURY REAL ESTATE | Canonical 21-Destination South India Catalog
// Used by both React Frontend (offline/Vite) & Node/SQLite Backend Seeding
// ============================================================================

import { PROPERTY_IMAGE_MAP } from './propertyImageMap.js';

export const COMPANY_NAME = 'Arunodaya Luxury Real Estate';
export const MANAGING_DIRECTOR_NAME = 'Harshavardhan Reddy';
export const HEAD_OFFICE_ADDRESS = 'Brundavana Colony, Kaguvada, Pathapatnam Mandal, Srikakulam District, Andhra Pradesh, India';
export const PRIMARY_CONTACT_PHONE = '9347440409';
export const PRIMARY_CONTACT_EMAIL = 'info@arunodayarealestate.in';
export const FALLBACK_PROPERTY_IMAGE = '';
export const HERO_SHOWCASE_IMAGE = '/assets/properties/Main%20photo.png';
export const PORTFOLIO_SHOWCASE_IMAGE = '/assets/properties/view%20portfolio%20Image.png';

export function toWebImageUrl(url) {
  if (!url || typeof url !== 'string') return url;
  if (!url.startsWith('/assets/properties/')) return url;
  const rel = url.slice('/assets/properties/'.length);
  if (/^(fallback|hero-showcase)\.jpg$/i.test(rel) || rel.startsWith('uploads/') || rel.startsWith('gallery/')) {
    return url;
  }
  return `/assets/web/${rel.replace(/\.(png|jpg|jpeg)$/i, '.jpg')}`;
}

export const PROPERTY_CATEGORIES = [
  '2 BHK Apartment',
  '3 BHK Apartment',
  '4 BHK Luxury Villa',
  'Independent House',
  'Duplex House',
  'Premium Penthouse',
  'Residential Plot',
  'Agricultural Land',
  'Commercial Building',
  'Luxury Farmhouse',
  'Premium Hotel',
  'Commercial Rental Space'
];

export const SERVICE_CATEGORIES = [
  {
    id: 'residential-sales',
    title: 'Residential Property Sales',
    subtitle: 'Independent houses, duplexes & family villas across 21 hubs',
    icon: 'home',
    filterParams: { category: 'residential-sales' }
  },
  {
    id: 'luxury-villas',
    title: 'Luxury Villas',
    subtitle: 'Architectural 4 BHK villas & terrace sky penthouses',
    icon: 'crown',
    filterParams: { category: 'luxury-villas' }
  },
  {
    id: 'apartment-sales',
    title: 'Apartment Sales',
    subtitle: 'Affordable 2 BHK & 3 BHK apartments in prime localities',
    icon: 'building',
    filterParams: { category: 'apartment-sales' }
  },
  {
    id: 'property-rentals',
    title: 'Property Rentals',
    subtitle: 'Monthly residential & commercial rental spaces in INR',
    icon: 'key',
    filterParams: { status: 'For Rent' }
  },
  {
    id: 'commercial-real-estate',
    title: 'Commercial Real Estate',
    subtitle: 'Commercial buildings, office floors & hospitality hotels',
    icon: 'briefcase',
    filterParams: { category: 'commercial-real-estate' }
  },
  {
    id: 'residential-plots',
    title: 'Residential Plots',
    subtitle: 'Layout plots with road access and clear boundaries',
    icon: 'layers',
    filterParams: { propertyType: 'Residential Plot' }
  },
  {
    id: 'land-opportunities',
    title: 'Land Opportunities',
    subtitle: 'Agricultural land & greenbelt farmhouse estates',
    icon: 'trees',
    filterParams: { category: 'land-opportunities' }
  },
  {
    id: 'property-consultation',
    title: 'Property Consultation',
    subtitle: 'Direct guidance from our Head Office advisory desk',
    icon: 'phone',
    isConsultation: true
  }
];

export const DESTINATION_DEFINITIONS = [
  { folder: 'korasavada', city: 'Korasavada', displayName: 'Korasavada / Srikakulam', district: 'Srikakulam', state: 'Andhra Pradesh', region: 'Andhra Pradesh', tagline: 'Head Office hub • Korasavada, Tekkali, Narasannapeta & Hiramandalam', image: '/assets/properties/property-001/exterior.jpg' },
  { folder: 'vijayawada', city: 'Vijayawada', displayName: 'Vijayawada', district: 'NTR', state: 'Andhra Pradesh', region: 'Andhra Pradesh', tagline: 'Benz Circle, Patamata, Gollapudi & Poranki properties', image: '/assets/properties/property-005/exterior.jpg' },
  { folder: 'visakhapatnam', city: 'Visakhapatnam', displayName: 'Visakhapatnam', district: 'Visakhapatnam', state: 'Andhra Pradesh', region: 'Andhra Pradesh', tagline: 'Rushikonda, MVP Colony, Madhurawada & Seethammadhara', image: '/assets/properties/visakhapatnam/Rushikonda%20Sea-Breeze%20Sky%20Penthouse.png' },
  { folder: 'guntur', city: 'Guntur', displayName: 'Guntur', district: 'Guntur', state: 'Andhra Pradesh', region: 'Andhra Pradesh', tagline: 'Vidyanagar, Brodipet, Gorantla & Pattabhipuram', image: '/assets/properties/guntur/Vidyanagar%20Parkside%20Duplex%20House.png' },
  { folder: 'tirupati', city: 'Tirupati', displayName: 'Tirupati', district: 'Tirupati', state: 'Andhra Pradesh', region: 'Andhra Pradesh', tagline: 'Alipiri Bypass, Tiruchanoor, Air Bypass & Chandragiri', image: '/assets/properties/tirupati/Alipiri%20Foothills%204%20BHK%20Villa.png' },
  { folder: 'nellore', city: 'Nellore', displayName: 'Nellore', district: 'SPSR Nellore', state: 'Andhra Pradesh', region: 'Andhra Pradesh', tagline: 'Magunta Layout, BV Nagar, Podalakur Road & Harinathpuram', image: '/assets/properties/nellore/Magunta%20Layout%20Independent%20House.png' },
  { folder: 'kurnool', city: 'Kurnool', displayName: 'Kurnool', district: 'Kurnool', state: 'Andhra Pradesh', region: 'Andhra Pradesh', tagline: 'Orvakal Corridor, Camp B Colony, Nandyal Checkpost & Kallur', image: '/assets/properties/kurnool/Orvakal%20Corridor%20Approved%20Plot.png' },
  { folder: 'rajahmundry', city: 'Rajahmundry', displayName: 'Rajahmundry', district: 'East Godavari', state: 'Andhra Pradesh', region: 'Andhra Pradesh', tagline: 'Kadiyam, Danavaipeta, Diwancheruvu & Tilak Road', image: '/assets/properties/rajahmundry/Kadiyam%20Botanical%20Luxury%20Farmhouse.png' },
  { folder: 'kakinada', city: 'Kakinada', displayName: 'Kakinada', district: 'Kakinada', state: 'Andhra Pradesh', region: 'Andhra Pradesh', tagline: 'Sarpavaram, Bhanugudi Junction, Vakalapudi & Gandhi Nagar', image: '/assets/properties/kakinada/Sarpavaram%20Junction%204%20BHK%20Villa.png' },
  { folder: 'amaravati', city: 'Amaravati', displayName: 'Amaravati', district: 'Palnadu / Guntur', state: 'Andhra Pradesh', region: 'Andhra Pradesh', tagline: 'Rayapudi, Mandadam, Velagapudi & Tadepalli avenues', image: '/assets/properties/amaravati/Rayapudi%20Seed%20Access%20Corner%20Plot%20(Open%20Plot%20%E2%80%93%20300%20Sq.%20Yards).png' },
  { folder: 'anantapur', city: 'Anantapur', displayName: 'Anantapur', district: 'Anantapuramu', state: 'Andhra Pradesh', region: 'Andhra Pradesh', tagline: 'Tapovanam, Raptadu, Saptagiri Circle & Kamalanagar', image: '/assets/properties/anantapur/Tapovanam%20Ridge%203%20BHK%20Apartment%20(3%20BHK%20Apartment%20%E2%80%93%201%2C520%20sqft).png' },
  { folder: 'hyderabad', city: 'Hyderabad', displayName: 'Hyderabad', district: 'Hyderabad', state: 'Telangana', region: 'Telangana', tagline: 'Jubilee Hills, Kokapet, Kompally & Madhapur properties', image: '/assets/properties/hyderabad/Jubilee%20Hills%20Sandstone%204%20BHK%20Villa.png' },
  { folder: 'warangal', city: 'Warangal', displayName: 'Warangal', district: 'Hanumakonda / Warangal', state: 'Telangana', region: 'Telangana', tagline: 'Nakkalagutta, Kazipet, Madikonda & Subedari', image: '/assets/properties/warangal/Nakkalagutta%20Emerald%20Duplex%20Residence.png' },
  { folder: 'karimnagar', city: 'Karimnagar', displayName: 'Karimnagar', district: 'Karimnagar', state: 'Telangana', region: 'Telangana', tagline: 'Mukarampura, Sapthagiri Colony, Alugunur & Jyothi Nagar', image: '/assets/properties/karimnagar/Mukarampura%20Modern%20Independent%20House.png' },
  { folder: 'nizamabad', city: 'Nizamabad', displayName: 'Nizamabad', district: 'Nizamabad', state: 'Telangana', region: 'Telangana', tagline: 'Khaleelwadi, Vinayak Nagar, Subhash Nagar & Pragathi Nagar', image: '/assets/properties/nizamabad/Khaleelwadi%20Commercial%20Corner%20Plaza%20(Commercial%20Building%20%E2%80%93%204%2C200%20sqft).png' },
  { folder: 'khammam', city: 'Khammam', displayName: 'Khammam', district: 'Khammam', state: 'Telangana', region: 'Telangana', tagline: 'Mamillagudem, Khanapuram Haveli, Srinivas Nagar & Rotary Nagar', image: '/assets/properties/khammam/Mamillagudem%20Palm%20Courtyard%20Duplex.png' },
  { folder: 'nalgonda', city: 'Nalgonda', displayName: 'Nalgonda', district: 'Nalgonda', state: 'Telangana', region: 'Telangana', tagline: 'Manyamchelka, Marriguda, Ramgiri & Prakasam Bazar', image: '/assets/properties/nalgonda/Manyamchelka%203%20BHK%20Family%20House%20(Independent%20House%20%E2%80%93%201%2C780%20sqft).png' },
  { folder: 'mahbubnagar', city: 'Mahbubnagar', displayName: 'Mahbubnagar', district: 'Mahbubnagar', state: 'Telangana', region: 'Telangana', tagline: 'Jadcherla Corridor, Yenugonda, Padmavathi Colony & Mettugadda', image: '/assets/properties/mahbubnagar/Jadcherla%20NH-44%20Residential%20Plot.png' },
  { folder: 'siddipet', city: 'Siddipet', displayName: 'Siddipet', district: 'Siddipet', state: 'Telangana', region: 'Telangana', tagline: 'Komaticheruvu, Prashanth Nagar, Duddeda & Bharath Nagar', image: '/assets/properties/siddipet/Komaticheruvu%20Terracotta%20Estate%20Villa.png' },
  { folder: 'bengaluru', city: 'Bengaluru', displayName: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka', region: 'Other South India', tagline: 'Sadashivanagar, Whitefield, Yelahanka & Electronic City', image: '/assets/properties/bengaluru/Sadashivanagar%20Canopy%20Corner%20Villa.png' },
  { folder: 'chennai', city: 'Chennai', displayName: 'Chennai', district: 'Chennai', state: 'Tamil Nadu', region: 'Other South India', tagline: 'Anna Nagar West, Adyar, Akkarai ECR & Navallur OMR', image: '/assets/properties/chennai/Anna%20Nagar%20West%20Independent%20Home.png' }
];

// 21 destinations x 4 unique properties = 84 Approved listings
const CATALOG_MATRIX = {
  korasavada: [
    { title: 'Korasavada Peaceful Independent House', locality: 'Korasavada', mandal: 'Pathapatnam Mandal', streetArea: 'Main Temple Enclave Road (Sample Street)', pinCode: '532214', propertyType: 'Independent House', status: 'For Sale', price: 3800000, bedrooms: 3, bathrooms: 3, areaSqFt: 1650, lotSize: '240 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Tekkali Sunrise Layout Residential Plot', locality: 'Tekkali', mandal: 'Tekkali Mandal', streetArea: 'Sompeta Highway Avenue, Plot 14 (Sample)', pinCode: '532201', propertyType: 'Residential Plot', status: 'For Sale', price: 950000, bedrooms: 0, bathrooms: 0, areaSqFt: 2160, lotSize: '240 Sq. Yards', furnishingStatus: 'Open Plot', featured: false },
    { title: 'Narasannapeta 2 BHK Rental Apartment', locality: 'Narasannapeta', mandal: 'Narasannapeta Mandal', streetArea: 'Station Road Extension (Sample Street)', pinCode: '532421', propertyType: '2 BHK Apartment', status: 'For Rent', price: 11500, bedrooms: 2, bathrooms: 2, areaSqFt: 1080, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Hiramandalam Vamsadhara Agricultural Land', locality: 'Hiramandalam', mandal: 'Hiramandalam Mandal', streetArea: 'Reservoir Irrigation Link Trail (Sample)', pinCode: '532459', propertyType: 'Agricultural Land', status: 'For Sale', price: 1450000, bedrooms: 0, bathrooms: 0, areaSqFt: 32670, lotSize: '0.75 Acres', furnishingStatus: 'Agricultural Land', featured: false }
  ],
  vijayawada: [
    { title: 'Benz Circle 4 BHK Courtyard Villa', locality: 'Benz Circle', mandal: 'Vijayawada Central Mandal', streetArea: 'MG Road Cross Lane 4 (Sample Street)', pinCode: '520010', propertyType: '4 BHK Luxury Villa', status: 'For Sale', price: 16500000, bedrooms: 4, bathrooms: 5, areaSqFt: 3450, lotSize: '360 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Patamata Enclave 3 BHK Apartment', locality: 'Patamata', mandal: 'Vijayawada East Mandal', streetArea: 'Gurunanak Colony Road (Sample Street)', pinCode: '520010', propertyType: '3 BHK Apartment', status: 'For Sale', price: 6400000, bedrooms: 3, bathrooms: 3, areaSqFt: 1680, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Gollapudi Riverview 2 BHK Rental', locality: 'Gollapudi', mandal: 'Vijayawada Rural Mandal', streetArea: 'Canal View Avenue, Phase 2 (Sample)', pinCode: '521225', propertyType: '2 BHK Apartment', status: 'For Rent', price: 14000, bedrooms: 2, bathrooms: 2, areaSqFt: 1120, lotSize: 'Apartment Unit', furnishingStatus: 'Furnished', featured: false },
    { title: 'Poranki Commercial Office Space', locality: 'Poranki', mandal: 'Penamaluru Mandal', streetArea: 'Bandar Road Corridor, First Floor (Sample)', pinCode: '521137', propertyType: 'Commercial Rental Space', status: 'For Rent', price: 42000, bedrooms: 0, bathrooms: 2, areaSqFt: 1850, lotSize: 'Commercial Floor', furnishingStatus: 'Semi-Furnished', featured: false }
  ],
  visakhapatnam: [
    { title: 'Rushikonda Sea-Breeze Sky Penthouse', locality: 'Rushikonda', mandal: 'Bheemunipatnam Mandal', streetArea: 'Coastal Hilltop Enclave (Sample Street)', pinCode: '530045', propertyType: 'Premium Penthouse', status: 'For Sale', price: 19500000, bedrooms: 4, bathrooms: 4, areaSqFt: 3200, lotSize: 'Penthouse Terrace Unit', furnishingStatus: 'Furnished', featured: true },
    { title: 'MVP Colony 3 BHK Coastal Apartment', locality: 'MVP Colony', mandal: 'Visakhapatnam Urban Mandal', streetArea: 'Sector 4 Park Avenue (Sample Street)', pinCode: '530017', propertyType: '3 BHK Apartment', status: 'For Sale', price: 7200000, bedrooms: 3, bathrooms: 3, areaSqFt: 1720, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Madhurawada IT Hill 2 BHK Apartment', locality: 'Madhurawada', mandal: 'Visakhapatnam Rural Mandal', streetArea: 'Kommadi Junction Link Road (Sample)', pinCode: '530048', propertyType: '2 BHK Apartment', status: 'For Sale', price: 4450000, bedrooms: 2, bathrooms: 2, areaSqFt: 1180, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Seethammadhara Duplex Family Lease', locality: 'Seethammadhara', mandal: 'Seethammadhara Mandal', streetArea: 'North Extension Park Lane (Sample)', pinCode: '530013', propertyType: 'Duplex House', status: 'For Rent', price: 24000, bedrooms: 3, bathrooms: 3, areaSqFt: 2050, lotSize: '210 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: false }
  ],
  guntur: [
    { title: 'Vidyanagar Parkside Duplex House', locality: 'Vidyanagar', mandal: 'Guntur West Mandal', streetArea: '3rd Line Park Cross (Sample Street)', pinCode: '522007', propertyType: 'Duplex House', status: 'For Sale', price: 8200000, bedrooms: 4, bathrooms: 4, areaSqFt: 2400, lotSize: '220 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Brodipet Heritage 2 BHK Apartment', locality: 'Brodipet', mandal: 'Guntur East Mandal', streetArea: '4th Line Market Enclave (Sample Street)', pinCode: '522002', propertyType: '2 BHK Apartment', status: 'For Sale', price: 3850000, bedrooms: 2, bathrooms: 2, areaSqFt: 1140, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Gorantla NH-16 Commercial Building', locality: 'Gorantla', mandal: 'Guntur Rural Mandal', streetArea: 'Inner Ring Junction Frontage (Sample)', pinCode: '522034', propertyType: 'Commercial Building', status: 'For Sale', price: 14500000, bedrooms: 0, bathrooms: 4, areaSqFt: 4600, lotSize: '360 Sq. Yards', furnishingStatus: 'Unfurnished', featured: false },
    { title: 'Pattabhipuram 2 BHK Rental Apartment', locality: 'Pattabhipuram', mandal: 'Guntur West Mandal', streetArea: 'Collectorate Link Avenue (Sample)', pinCode: '522006', propertyType: '2 BHK Apartment', status: 'For Rent', price: 13500, bedrooms: 2, bathrooms: 2, areaSqFt: 1090, lotSize: 'Apartment Unit', furnishingStatus: 'Furnished', featured: false }
  ],
  tirupati: [
    { title: 'Alipiri Foothills 4 BHK Villa', locality: 'Alipiri Bypass', mandal: 'Tirupati Urban Mandal', streetArea: 'Kapila Teertham Cross Avenue (Sample)', pinCode: '517507', propertyType: '4 BHK Luxury Villa', status: 'For Sale', price: 14200000, bedrooms: 4, bathrooms: 4, areaSqFt: 3100, lotSize: '310 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Tiruchanoor Bypass Premium Hotel', locality: 'Tiruchanoor Road', mandal: 'Tirupati Rural Mandal', streetArea: 'Padmavathi Puram Highway Front (Sample)', pinCode: '517503', propertyType: 'Premium Hotel', status: 'For Sale', price: 28500000, bedrooms: 12, bathrooms: 14, areaSqFt: 9800, lotSize: '650 Sq. Yards', furnishingStatus: 'Furnished', featured: false },
    { title: 'Air Bypass Road 3 BHK Apartment', locality: 'Air Bypass Road', mandal: 'Tirupati Urban Mandal', streetArea: 'KT Road Residential Block (Sample)', pinCode: '517501', propertyType: '3 BHK Apartment', status: 'For Sale', price: 5600000, bedrooms: 3, bathrooms: 3, areaSqFt: 1560, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Chandragiri Greenbelt Orchard Farmhouse', locality: 'Chandragiri', mandal: 'Chandragiri Mandal', streetArea: 'Valley Plantation Road (Sample)', pinCode: '517101', propertyType: 'Luxury Farmhouse', status: 'For Rent', price: 25000, bedrooms: 2, bathrooms: 2, areaSqFt: 1900, lotSize: '0.6 Acres', furnishingStatus: 'Furnished', featured: false }
  ],
  nellore: [
    { title: 'Magunta Layout Independent House', locality: 'Magunta Layout', mandal: 'Nellore Urban Mandal', streetArea: 'Childrens Park Cross Road (Sample)', pinCode: '524003', propertyType: 'Independent House', status: 'For Sale', price: 7400000, bedrooms: 3, bathrooms: 3, areaSqFt: 2150, lotSize: '230 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'BV Nagar 2 BHK Budget Apartment', locality: 'BV Nagar', mandal: 'Nellore Urban Mandal', streetArea: 'Grand Trunk Link Lane (Sample)', pinCode: '524004', propertyType: '2 BHK Apartment', status: 'For Sale', price: 3150000, bedrooms: 2, bathrooms: 2, areaSqFt: 1060, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Podalakur Road Layout Plot', locality: 'Podalakur Road', mandal: 'Nellore Rural Mandal', streetArea: 'Venkateswara Puram Block C (Sample)', pinCode: '524005', propertyType: 'Residential Plot', status: 'For Sale', price: 1650000, bedrooms: 0, bathrooms: 0, areaSqFt: 1980, lotSize: '220 Sq. Yards', furnishingStatus: 'Open Plot', featured: false },
    { title: 'Harinathpuram 3 BHK Rental Home', locality: 'Harinathpuram', mandal: 'Nellore Urban Mandal', streetArea: 'Pinakini Colony 2nd Cross (Sample)', pinCode: '524003', propertyType: '3 BHK Apartment', status: 'For Rent', price: 16000, bedrooms: 3, bathrooms: 2, areaSqFt: 1450, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false }
  ],
  kurnool: [
    { title: 'Orvakal Corridor Approved Plot', locality: 'Orvakal Junction', mandal: 'Orvakal Mandal', streetArea: 'NH-40 Layout Extension (Sample)', pinCode: '518010', propertyType: 'Residential Plot', status: 'For Sale', price: 780000, bedrooms: 0, bathrooms: 0, areaSqFt: 1620, lotSize: '180 Sq. Yards', furnishingStatus: 'Open Plot', featured: false },
    { title: 'Camp B Colony Independent House', locality: 'Camp B Colony', mandal: 'Kurnool Urban Mandal', streetArea: 'Tungabhadra Canal Lane (Sample)', pinCode: '518002', propertyType: 'Independent House', status: 'For Sale', price: 5900000, bedrooms: 3, bathrooms: 3, areaSqFt: 1950, lotSize: '200 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Nandyal Checkpost Commercial Rental', locality: 'Nandyal Checkpost', mandal: 'Kurnool Urban Mandal', streetArea: 'Bellary Chowrasta Arcade (Sample)', pinCode: '518002', propertyType: 'Commercial Rental Space', status: 'For Rent', price: 24500, bedrooms: 0, bathrooms: 2, areaSqFt: 1400, lotSize: 'Commercial Suite', furnishingStatus: 'Unfurnished', featured: false },
    { title: 'Kallur Estate 2 BHK Rental Flat', locality: 'Kallur', mandal: 'Kallur Mandal', streetArea: 'Revenue Colony Road (Sample Street)', pinCode: '518003', propertyType: '2 BHK Apartment', status: 'For Rent', price: 11000, bedrooms: 2, bathrooms: 2, areaSqFt: 1050, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false }
  ],
  rajahmundry: [
    { title: 'Kadiyam Botanical Luxury Farmhouse', locality: 'Kadiyam', mandal: 'Kadiyam Mandal', streetArea: 'Nursery Avenue Trail (Sample)', pinCode: '533126', propertyType: 'Luxury Farmhouse', status: 'For Sale', price: 9200000, bedrooms: 3, bathrooms: 3, areaSqFt: 2600, lotSize: '0.8 Acres', furnishingStatus: 'Furnished', featured: true },
    { title: 'Danavaipeta Tree-Lined 3 BHK Flat', locality: 'Danavaipeta', mandal: 'Rajahmundry Urban Mandal', streetArea: 'Koneru Center Cross Road (Sample)', pinCode: '533103', propertyType: '3 BHK Apartment', status: 'For Sale', price: 6100000, bedrooms: 3, bathrooms: 3, areaSqFt: 1640, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Diwancheruvu Highway Agricultural Land', locality: 'Diwancheruvu', mandal: 'Rajanagaram Mandal', streetArea: 'NH-16 Rajanagaram Stretch (Sample)', pinCode: '533296', propertyType: 'Agricultural Land', status: 'For Sale', price: 2200000, bedrooms: 0, bathrooms: 0, areaSqFt: 43560, lotSize: '1.0 Acre', furnishingStatus: 'Agricultural Land', featured: false },
    { title: 'Tilak Road 2 BHK Rental Flat', locality: 'Tilak Road', mandal: 'Rajahmundry Urban Mandal', streetArea: 'Morampudi Link Cross (Sample)', pinCode: '533103', propertyType: '2 BHK Apartment', status: 'For Rent', price: 12500, bedrooms: 2, bathrooms: 2, areaSqFt: 1040, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false }
  ],
  kakinada: [
    { title: 'Sarpavaram Junction 4 BHK Villa', locality: 'Sarpavaram', mandal: 'Kakinada Rural Mandal', streetArea: 'Madhava Nagar Avenue (Sample)', pinCode: '533005', propertyType: '4 BHK Luxury Villa', status: 'For Sale', price: 13800000, bedrooms: 4, bathrooms: 4, areaSqFt: 3050, lotSize: '300 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Bhanugudi Commercial Center Building', locality: 'Bhanugudi Junction', mandal: 'Kakinada Urban Mandal', streetArea: 'Main Road Arcade Square (Sample)', pinCode: '533003', propertyType: 'Commercial Building', status: 'For Sale', price: 11500000, bedrooms: 0, bathrooms: 3, areaSqFt: 3800, lotSize: '280 Sq. Yards', furnishingStatus: 'Unfurnished', featured: false },
    { title: 'Vakalapudi Sea-Breeze 2 BHK Flat', locality: 'Vakalapudi', mandal: 'Kakinada Rural Mandal', streetArea: 'Beach Road Enclave (Sample Street)', pinCode: '533005', propertyType: '2 BHK Apartment', status: 'For Sale', price: 3900000, bedrooms: 2, bathrooms: 2, areaSqFt: 1150, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Gandhi Nagar 2 BHK Apartment Lease', locality: 'Gandhi Nagar', mandal: 'Kakinada Urban Mandal', streetArea: 'Cinema Road Park Lane (Sample)', pinCode: '533004', propertyType: '2 BHK Apartment', status: 'For Rent', price: 15000, bedrooms: 2, bathrooms: 2, areaSqFt: 1120, lotSize: 'Apartment Unit', furnishingStatus: 'Furnished', featured: false }
  ],
  amaravati: [
    { title: 'Rayapudi Seed Access Corner Plot', locality: 'Rayapudi', mandal: 'Thullur Mandal', streetArea: 'Seed Access Boulevard (Sample Street)', pinCode: '522237', propertyType: 'Residential Plot', status: 'For Sale', price: 3400000, bedrooms: 0, bathrooms: 0, areaSqFt: 2700, lotSize: '300 Sq. Yards', furnishingStatus: 'Open Plot', featured: true },
    { title: 'Mandadam Gated 3 BHK Residence', locality: 'Mandadam', mandal: 'Thullur Mandal', streetArea: 'Secretariat Link Avenue (Sample)', pinCode: '522237', propertyType: '3 BHK Apartment', status: 'For Sale', price: 7600000, bedrooms: 3, bathrooms: 3, areaSqFt: 1890, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Velagapudi Independent House', locality: 'Velagapudi', mandal: 'Thullur Mandal', streetArea: 'Civic Avenue Sector 2 (Sample)', pinCode: '522237', propertyType: 'Independent House', status: 'For Sale', price: 8400000, bedrooms: 3, bathrooms: 3, areaSqFt: 2200, lotSize: '240 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Tadepalli Boulevard 2 BHK Rental', locality: 'Tadepalli', mandal: 'Tadepalli Mandal', streetArea: 'Barrage View Enclave (Sample)', pinCode: '522501', propertyType: '2 BHK Apartment', status: 'For Rent', price: 17500, bedrooms: 2, bathrooms: 2, areaSqFt: 1190, lotSize: 'Apartment Unit', furnishingStatus: 'Furnished', featured: false }
  ],
  anantapur: [
    { title: 'Tapovanam Ridge 3 BHK Apartment', locality: 'Tapovanam', mandal: 'Anantapur Rural Mandal', streetArea: 'Tapovanam Circle Avenue (Sample)', pinCode: '515004', propertyType: '3 BHK Apartment', status: 'For Sale', price: 4950000, bedrooms: 3, bathrooms: 3, areaSqFt: 1520, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Raptadu NH-44 Agricultural Land', locality: 'Raptadu', mandal: 'Raptadu Mandal', streetArea: 'Highway Plantation Belt (Sample)', pinCode: '515722', propertyType: 'Agricultural Land', status: 'For Sale', price: 1150000, bedrooms: 0, bathrooms: 0, areaSqFt: 26136, lotSize: '0.60 Acres', furnishingStatus: 'Agricultural Land', featured: false },
    { title: 'Saptagiri Circle 2 BHK Flat', locality: 'Saptagiri Circle', mandal: 'Anantapur Urban Mandal', streetArea: 'Subhash Road 3rd Cross (Sample)', pinCode: '515001', propertyType: '2 BHK Apartment', status: 'For Sale', price: 2850000, bedrooms: 2, bathrooms: 2, areaSqFt: 1020, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Kamalanagar Independent Rental Home', locality: 'Kamalanagar', mandal: 'Anantapur Urban Mandal', streetArea: 'Ram Nagar Extension Lane (Sample)', pinCode: '515001', propertyType: 'Independent House', status: 'For Rent', price: 14500, bedrooms: 2, bathrooms: 2, areaSqFt: 1350, lotSize: '150 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: false }
  ],
  hyderabad: [
    { title: 'Jubilee Hills Sandstone 4 BHK Villa', locality: 'Jubilee Hills', mandal: 'Shaikpet Mandal', streetArea: 'Road No. 45 Courtyard Enclave (Sample)', pinCode: '500033', propertyType: '4 BHK Luxury Villa', status: 'For Sale', price: 34500000, bedrooms: 4, bathrooms: 5, areaSqFt: 4500, lotSize: '500 Sq. Yards', furnishingStatus: 'Furnished', featured: true },
    { title: 'Kokapet Financial Skyline Penthouse', locality: 'Kokapet', mandal: 'Gandipet Mandal', streetArea: 'Golden Mile Highrise Block (Sample)', pinCode: '500075', propertyType: 'Premium Penthouse', status: 'For Sale', price: 18500000, bedrooms: 4, bathrooms: 4, areaSqFt: 3250, lotSize: 'Penthouse Suite', furnishingStatus: 'Furnished', featured: true },
    { title: 'Kompally Courtyard 3 BHK Apartment', locality: 'Kompally', mandal: 'Quthbullapur Mandal', streetArea: 'Suchitra Palm Road (Sample Street)', pinCode: '500100', propertyType: '3 BHK Apartment', status: 'For Sale', price: 7800000, bedrooms: 3, bathrooms: 3, areaSqFt: 1820, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Madhapur HITEC 2 BHK Rental Flat', locality: 'Madhapur', mandal: 'Serilingampally Mandal', streetArea: 'Image Hospital Lane (Sample Street)', pinCode: '500081', propertyType: '2 BHK Apartment', status: 'For Rent', price: 24000, bedrooms: 2, bathrooms: 2, areaSqFt: 1180, lotSize: 'Apartment Unit', furnishingStatus: 'Furnished', featured: false }
  ],
  warangal: [
    { title: 'Nakkalagutta Emerald Duplex Residence', locality: 'Nakkalagutta', mandal: 'Hanamkonda Mandal', streetArea: 'Adalat Circle Enclave (Sample Street)', pinCode: '506001', propertyType: 'Duplex House', status: 'For Sale', price: 8800000, bedrooms: 4, bathrooms: 4, areaSqFt: 2550, lotSize: '260 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Kazipet Station Road 2 BHK Flat', locality: 'Kazipet', mandal: 'Kazipet Mandal', streetArea: 'Fatima Junction Cross (Sample Street)', pinCode: '506003', propertyType: '2 BHK Apartment', status: 'For Sale', price: 3400000, bedrooms: 2, bathrooms: 2, areaSqFt: 1110, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Madikonda Corridor Residential Plot', locality: 'Madikonda', mandal: 'Kazipet Mandal', streetArea: 'Textile Park Link Layout (Sample)', pinCode: '506142', propertyType: 'Residential Plot', status: 'For Sale', price: 1850000, bedrooms: 0, bathrooms: 0, areaSqFt: 2250, lotSize: '250 Sq. Yards', furnishingStatus: 'Open Plot', featured: false },
    { title: 'Subedari Commercial Rental Floor', locality: 'Subedari', mandal: 'Hanamkonda Mandal', streetArea: 'Hunter Road Commercial Wing (Sample)', pinCode: '506001', propertyType: 'Commercial Rental Space', status: 'For Rent', price: 28000, bedrooms: 0, bathrooms: 2, areaSqFt: 1650, lotSize: 'Commercial Suite', furnishingStatus: 'Unfurnished', featured: false }
  ],
  karimnagar: [
    { title: 'Mukarampura Modern Independent House', locality: 'Mukarampura', mandal: 'Karimnagar Urban Mandal', streetArea: 'Bypass Link Avenue (Sample Street)', pinCode: '505001', propertyType: 'Independent House', status: 'For Sale', price: 6800000, bedrooms: 3, bathrooms: 3, areaSqFt: 2050, lotSize: '220 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Sapthagiri Colony 3 BHK Apartment', locality: 'Sapthagiri Colony', mandal: 'Karimnagar Urban Mandal', streetArea: 'Tower Circle Park Lane (Sample)', pinCode: '505001', propertyType: '3 BHK Apartment', status: 'For Sale', price: 5200000, bedrooms: 3, bathrooms: 3, areaSqFt: 1540, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Alugunur Greenbelt Luxury Farmhouse', locality: 'Alugunur', mandal: 'Thimmapur Mandal', streetArea: 'Manair Lakebelt Drive (Sample)', pinCode: '505527', propertyType: 'Luxury Farmhouse', status: 'For Sale', price: 7400000, bedrooms: 3, bathrooms: 3, areaSqFt: 2100, lotSize: '0.60 Acres', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Jyothi Nagar 2 BHK Rental Flat', locality: 'Jyothi Nagar', mandal: 'Karimnagar Urban Mandal', streetArea: 'Collectorate Front Lane (Sample)', pinCode: '505001', propertyType: '2 BHK Apartment', status: 'For Rent', price: 11500, bedrooms: 2, bathrooms: 2, areaSqFt: 1030, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false }
  ],
  nizamabad: [
    { title: 'Khaleelwadi Commercial Corner Plaza', locality: 'Khaleelwadi', mandal: 'Nizamabad North Mandal', streetArea: 'Station Road Square (Sample Street)', pinCode: '503001', propertyType: 'Commercial Building', status: 'For Sale', price: 13500000, bedrooms: 0, bathrooms: 4, areaSqFt: 4200, lotSize: '340 Sq. Yards', furnishingStatus: 'Unfurnished', featured: false },
    { title: 'Vinayak Nagar Family House', locality: 'Vinayak Nagar', mandal: 'Nizamabad South Mandal', streetArea: 'Arya Nagar Cross Street (Sample)', pinCode: '503003', propertyType: 'Independent House', status: 'For Sale', price: 5700000, bedrooms: 3, bathrooms: 3, areaSqFt: 1920, lotSize: '200 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Subhash Nagar 2 BHK Apartment', locality: 'Subhash Nagar', mandal: 'Nizamabad Urban Mandal', streetArea: 'Bodhan Road Lane 2 (Sample Street)', pinCode: '503002', propertyType: '2 BHK Apartment', status: 'For Sale', price: 2950000, bedrooms: 2, bathrooms: 2, areaSqFt: 1040, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Pragathi Nagar 2 BHK Rental Apartment', locality: 'Pragathi Nagar', mandal: 'Nizamabad Urban Mandal', streetArea: 'Armoor Highway Block (Sample)', pinCode: '503003', propertyType: '2 BHK Apartment', status: 'For Rent', price: 10500, bedrooms: 2, bathrooms: 2, areaSqFt: 980, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false }
  ],
  khammam: [
    { title: 'Mamillagudem Palm Courtyard Duplex', locality: 'Mamillagudem', mandal: 'Khammam Urban Mandal', streetArea: 'Wyra Road Colony Cross (Sample)', pinCode: '507001', propertyType: 'Duplex House', status: 'For Sale', price: 7900000, bedrooms: 4, bathrooms: 4, areaSqFt: 2420, lotSize: '240 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Khanapuram Haveli Orchard Plot', locality: 'Khanapuram Haveli', mandal: 'Khammam Urban Mandal', streetArea: 'Tekulapally Enclave Lane (Sample)', pinCode: '507002', propertyType: 'Residential Plot', status: 'For Sale', price: 1250000, bedrooms: 0, bathrooms: 0, areaSqFt: 1800, lotSize: '200 Sq. Yards', furnishingStatus: 'Open Plot', featured: false },
    { title: 'Srinivas Nagar 2 BHK Apartment', locality: 'Srinivas Nagar', mandal: 'Khammam Urban Mandal', streetArea: 'Kaviraj Nagar Street (Sample)', pinCode: '507003', propertyType: '2 BHK Apartment', status: 'For Sale', price: 3300000, bedrooms: 2, bathrooms: 2, areaSqFt: 1090, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Rotary Nagar 2 BHK Family Lease', locality: 'Rotary Nagar', mandal: 'Khammam Urban Mandal', streetArea: 'Bypass Service Lane (Sample)', pinCode: '507002', propertyType: '2 BHK Apartment', status: 'For Rent', price: 12000, bedrooms: 2, bathrooms: 2, areaSqFt: 1020, lotSize: 'Apartment Unit', furnishingStatus: 'Furnished', featured: false }
  ],
  nalgonda: [
    { title: 'Manyamchelka 3 BHK Family House', locality: 'Manyamchelka', mandal: 'Nalgonda Mandal', streetArea: 'DEO Office Colony Road (Sample)', pinCode: '508001', propertyType: 'Independent House', status: 'For Sale', price: 4800000, bedrooms: 3, bathrooms: 3, areaSqFt: 1780, lotSize: '190 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Marriguda Agricultural Organic Land', locality: 'Marriguda Bypass', mandal: 'Nalgonda Mandal', streetArea: 'Choutuppal Highway Stretch (Sample)', pinCode: '508245', propertyType: 'Agricultural Land', status: 'For Sale', price: 1800000, bedrooms: 0, bathrooms: 0, areaSqFt: 39204, lotSize: '0.90 Acres', furnishingStatus: 'Agricultural Land', featured: false },
    { title: 'Ramgiri Enclave Residential Plot', locality: 'Ramgiri', mandal: 'Nalgonda Mandal', streetArea: 'Miryalaguda Highway Link (Sample)', pinCode: '508002', propertyType: 'Residential Plot', status: 'For Sale', price: 850000, bedrooms: 0, bathrooms: 0, areaSqFt: 1620, lotSize: '180 Sq. Yards', furnishingStatus: 'Open Plot', featured: false },
    { title: 'Prakasam Bazar Commercial Space', locality: 'Prakasam Bazar', mandal: 'Nalgonda Mandal', streetArea: 'Clock Tower Centre (Sample Street)', pinCode: '508001', propertyType: 'Commercial Rental Space', status: 'For Rent', price: 22000, bedrooms: 0, bathrooms: 2, areaSqFt: 1350, lotSize: 'Commercial Suite', furnishingStatus: 'Unfurnished', featured: false }
  ],
  mahbubnagar: [
    { title: 'Jadcherla NH-44 Residential Plot', locality: 'Jadcherla Corridor', mandal: 'Jadcherla Mandal', streetArea: 'Expressway Industrial Link (Sample)', pinCode: '509301', propertyType: 'Residential Plot', status: 'For Sale', price: 690000, bedrooms: 0, bathrooms: 0, areaSqFt: 1440, lotSize: '160 Sq. Yards', furnishingStatus: 'Open Plot', featured: false },
    { title: 'Yenugonda Greenbelt Family Home', locality: 'Yenugonda', mandal: 'Mahbubnagar Urban Mandal', streetArea: 'Pillalamarri Road Enclave (Sample)', pinCode: '509002', propertyType: 'Independent House', status: 'For Sale', price: 4600000, bedrooms: 3, bathrooms: 3, areaSqFt: 1720, lotSize: '185 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Padmavathi Colony 2 BHK Flat', locality: 'Padmavathi Colony', mandal: 'Mahbubnagar Urban Mandal', streetArea: 'Raichur Road Lane 3 (Sample Street)', pinCode: '509001', propertyType: '2 BHK Apartment', status: 'For Sale', price: 2650000, bedrooms: 2, bathrooms: 2, areaSqFt: 980, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Mettugadda 2 BHK Executive Rental', locality: 'Mettugadda', mandal: 'Mahbubnagar Urban Mandal', streetArea: 'Station Main Avenue (Sample)', pinCode: '509001', propertyType: '2 BHK Apartment', status: 'For Rent', price: 9500, bedrooms: 2, bathrooms: 2, areaSqFt: 960, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false }
  ],
  siddipet: [
    { title: 'Komaticheruvu Terracotta Estate Villa', locality: 'Komaticheruvu', mandal: 'Siddipet Urban Mandal', streetArea: 'Komaticheruvu Bund Road (Sample)', pinCode: '502103', propertyType: '4 BHK Luxury Villa', status: 'For Sale', price: 11800000, bedrooms: 4, bathrooms: 4, areaSqFt: 2950, lotSize: '310 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Prashanth Nagar Duplex Residence', locality: 'Prashanth Nagar', mandal: 'Siddipet Urban Mandal', streetArea: 'Hyderabad Bypass Cross (Sample)', pinCode: '502103', propertyType: 'Duplex House', status: 'For Sale', price: 6400000, bedrooms: 3, bathrooms: 3, areaSqFt: 2150, lotSize: '215 Sq. Yards', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Duddeda Highway Agricultural Land', locality: 'Duddeda', mandal: 'Kondapak Mandal', streetArea: 'Rajiv Rahadari Vicinity (Sample)', pinCode: '502277', propertyType: 'Agricultural Land', status: 'For Sale', price: 1950000, bedrooms: 0, bathrooms: 0, areaSqFt: 43560, lotSize: '1.0 Acre', furnishingStatus: 'Agricultural Land', featured: false },
    { title: 'Bharath Nagar 2 BHK Rental Flat', locality: 'Bharath Nagar', mandal: 'Siddipet Urban Mandal', streetArea: 'Medak Road Colony (Sample Street)', pinCode: '502103', propertyType: '2 BHK Apartment', status: 'For Rent', price: 8500, bedrooms: 2, bathrooms: 2, areaSqFt: 940, lotSize: 'Apartment Unit', furnishingStatus: 'Unfurnished', featured: false }
  ],
  bengaluru: [
    { title: 'Sadashivanagar Canopy Corner Villa', locality: 'Sadashivanagar', mandal: 'Bengaluru North Division', streetArea: 'Sankey Tank Cross Avenue (Sample)', pinCode: '560080', propertyType: '4 BHK Luxury Villa', status: 'For Sale', price: 38500000, bedrooms: 4, bathrooms: 5, areaSqFt: 4200, lotSize: '3,600 Sq. Ft Plot', furnishingStatus: 'Furnished', featured: true },
    { title: 'Whitefield Gated 3 BHK Apartment', locality: 'Whitefield', mandal: 'Mahadevapura Division', streetArea: 'ITPL Main Cross Block (Sample)', pinCode: '560066', propertyType: '3 BHK Apartment', status: 'For Sale', price: 8400000, bedrooms: 3, bathrooms: 3, areaSqFt: 1780, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Yelahanka Tech Corridor Hotel', locality: 'Yelahanka', mandal: 'Bengaluru North Division', streetArea: 'Airport Express Frontage (Sample)', pinCode: '560064', propertyType: 'Premium Hotel', status: 'For Sale', price: 32000000, bedrooms: 14, bathrooms: 16, areaSqFt: 11500, lotSize: '9,500 Sq. Ft Site', furnishingStatus: 'Furnished', featured: false },
    { title: 'Electronic City 2 BHK Rental Suite', locality: 'Electronic City', mandal: 'Bengaluru South Division', streetArea: 'Neeladri Road Enclave (Sample)', pinCode: '560100', propertyType: '2 BHK Apartment', status: 'For Rent', price: 22000, bedrooms: 2, bathrooms: 2, areaSqFt: 1150, lotSize: 'Apartment Unit', furnishingStatus: 'Furnished', featured: false }
  ],
  chennai: [
    { title: 'Anna Nagar West Independent Home', locality: 'Anna Nagar West', mandal: 'Aminjikarai Taluk', streetArea: '2nd Avenue Park Extension (Sample)', pinCode: '600040', propertyType: 'Independent House', status: 'For Sale', price: 8900000, bedrooms: 3, bathrooms: 3, areaSqFt: 2350, lotSize: '1.4 Grounds', furnishingStatus: 'Semi-Furnished', featured: true },
    { title: 'Adyar Banyan-Lined 3 BHK Apartment', locality: 'Adyar', mandal: 'Mylapore-Triplicane Taluk', streetArea: 'Gandhi Nagar 3rd Main (Sample)', pinCode: '600020', propertyType: '3 BHK Apartment', status: 'For Sale', price: 8200000, bedrooms: 3, bathrooms: 3, areaSqFt: 1810, lotSize: 'Apartment Unit', furnishingStatus: 'Semi-Furnished', featured: false },
    { title: 'Akkarai ECR Coastal 4 BHK Villa', locality: 'Akkarai ECR', mandal: 'Sholinganallur Taluk', streetArea: 'East Coast Beach Lane (Sample)', pinCode: '600119', propertyType: '4 BHK Luxury Villa', status: 'For Sale', price: 26500000, bedrooms: 4, bathrooms: 4, areaSqFt: 3650, lotSize: '2 Grounds', furnishingStatus: 'Furnished', featured: true },
    { title: 'OMR Navallur 2 BHK Apartment Rental', locality: 'Navallur OMR', mandal: 'Thiruporur Taluk', streetArea: 'Rajiv Gandhi Salai Enclave (Sample)', pinCode: '603103', propertyType: '2 BHK Apartment', status: 'For Rent', price: 21000, bedrooms: 2, bathrooms: 2, areaSqFt: 1140, lotSize: 'Apartment Unit', furnishingStatus: 'Furnished', featured: false }
  ]
};

function getAmenities(propertyType) {
  if (propertyType === 'Residential Plot') return ['Approach Road Access', 'Clear Boundary Markings', 'Perimeter Tree Line', 'Layout Drainage'];
  if (propertyType === 'Agricultural Land') return ['Water Borewell Access', 'Natural Soil Fertility', 'Road Connectivity', 'Boundary Pillars'];
  if (propertyType === 'Premium Hotel') return ['Reception Lobby', 'Banquet & Conference Hall', 'In-House Restaurant', 'Guest Pool', 'Parking Zone'];
  if (propertyType.includes('Commercial')) return ['Main Road Frontage', 'Power Backup', 'Lift & Reception', 'Dedicated Parking'];
  if (propertyType.includes('Villa') || propertyType.includes('Penthouse') || propertyType.includes('Farmhouse')) {
    return ['Private Garden Courtyard', 'Pool Deck / Terrace', 'Covered Car Parking', 'Backup Power', 'Modular Kitchen', '24/7 Watchman Security'];
  }
  return ['Covered Parking', 'Balcony Sit-Out', 'Modular Kitchen', 'Power Backup', '24/7 Water Supply'];
}

export function generateSouthIndiaProperties() {
  const list = [];
  let seq = 0;

  for (const dest of DESTINATION_DEFINITIONS) {
    const entries = CATALOG_MATRIX[dest.folder] || [];
    entries.forEach((entry, idx) => {
      seq++;
      const id = `prop-${dest.folder}-${idx + 1}`;
      const mapped = PROPERTY_IMAGE_MAP[id];
      const gallery = mapped && Array.isArray(mapped.gallery) ? mapped.gallery : [];
      const images = mapped && Array.isArray(mapped.images) ? mapped.images : [];
      const address = `${entry.streetArea}, ${entry.locality}, ${entry.mandal}, ${dest.district} District, ${dest.state} - ${entry.pinCode}`;
      const description = `Sample Demo Property in ${entry.locality}, ${dest.displayName} (${dest.state}). ${entry.propertyType} available ${entry.status.toLowerCase()} with ${entry.areaSqFt.toLocaleString('en-IN')} Sq Ft area and indicative INR pricing.`;

      list.push({
        id,
        title: entry.title,
        description,
        price: entry.price,
        status: entry.status,
        propertyType: entry.propertyType,
        location: `${entry.locality}, ${dest.city}, ${dest.state}`,
        address,
        state: dest.state,
        district: dest.district,
        city: dest.city,
        mandal: entry.mandal,
        locality: entry.locality,
        streetArea: entry.streetArea,
        pinCode: entry.pinCode,
        latitude: null,
        longitude: null,
        hasVerifiedCoordinates: false,
        furnishingStatus: entry.furnishingStatus,
        nearbyLandmarks: `${entry.locality} & ${entry.mandal} vicinity`,
        bedrooms: entry.bedrooms,
        bathrooms: entry.bathrooms,
        areaSqFt: entry.areaSqFt,
        builtUpArea: (entry.propertyType === 'Residential Plot' || entry.propertyType === 'Agricultural Land') ? 0 : entry.areaSqFt,
        yearBuilt: 2024,
        garage: entry.bedrooms > 0 ? 1 : 2,
        lotSize: entry.lotSize,
        featured: Boolean(entry.featured),
        approvalStatus: 'Approved',
        agentId: 'agt-1',
        images,
        gallery,
        amenities: getAmenities(entry.propertyType),
        dateAdded: new Date(Date.UTC(2026, 10, Math.max(1, 28 - (seq % 25)))).toISOString(),
        owner: {
          name: `${MANAGING_DIRECTOR_NAME} (Advisory Desk)`,
          agency: COMPANY_NAME,
          phone: PRIMARY_CONTACT_PHONE,
          email: PRIMARY_CONTACT_EMAIL
        }
      });
    });
  }
  return list;
}

export function matchesCategoryFilter(property, categorySlug) {
  if (!categorySlug || categorySlug === 'All') return true;
  const pt = (property.propertyType || '').toLowerCase();
  if (categorySlug === 'residential-sales') {
    return property.status === 'For Sale' && ['independent house', 'duplex house', '2 bhk apartment', '3 bhk apartment', '4 bhk luxury villa', 'premium penthouse', 'luxury farmhouse'].includes(pt);
  }
  if (categorySlug === 'luxury-villas') {
    return pt.includes('villa') || pt.includes('penthouse');
  }
  if (categorySlug === 'apartment-sales') {
    return property.status === 'For Sale' && (pt.includes('apartment') || pt.includes('penthouse'));
  }
  if (categorySlug === 'property-rentals') {
    return property.status === 'For Rent';
  }
  if (categorySlug === 'commercial-real-estate') {
    return pt.includes('commercial') || pt.includes('hotel');
  }
  if (categorySlug === 'residential-plots') {
    return pt === 'residential plot';
  }
  if (categorySlug === 'land-opportunities') {
    return pt === 'agricultural land' || pt === 'luxury farmhouse';
  }
  return true;
}
