// ============================================================================
// ARUNODAYA LUXURY REAL ESTATE | Full-Stack REST API Handlers & Controllers
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { db } from './db.js';
import {
  hashPassword,
  verifyPassword,
  createSession,
  deleteSession,
  authenticateRequest,
  requireAdmin,
  isAdminRole
} from './auth.js';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'assets', 'properties', 'uploads');

/**
 * Format property row from SQLite into JSON-friendly object
 */
export function formatPropertyRow(row) {
  if (!row) return null;
  const images = row.images_json ? JSON.parse(row.images_json) : [];
  let gallery = [];
  try {
    gallery = row.gallery_json ? JSON.parse(row.gallery_json) : [];
  } catch { gallery = []; }
  if ((!Array.isArray(gallery) || gallery.length === 0) && images.length > 0) {
    gallery = images.map((url, idx) => ({ label: idx === 0 ? 'Front Exterior View' : `Property View ${idx + 1}`, url }));
  }

  const lat = row.latitude !== null && row.latitude !== undefined && row.latitude !== '' ? Number(row.latitude) : null;
  const lng = row.longitude !== null && row.longitude !== undefined && row.longitude !== '' ? Number(row.longitude) : null;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: Number(row.price),
    status: row.status,
    propertyType: row.property_type,
    location: row.location,
    address: row.address,
    state: row.state || '',
    district: row.district || '',
    city: row.city || '',
    mandal: row.mandal || '',
    locality: row.locality || '',
    streetArea: row.street_area || '',
    pinCode: row.pin_code || '',
    latitude: Number.isFinite(lat) ? lat : null,
    longitude: Number.isFinite(lng) ? lng : null,
    hasVerifiedCoordinates: Number.isFinite(lat) && Number.isFinite(lng),
    furnishingStatus: row.furnishing_status || 'Semi-Furnished',
    builtUpArea: Number(row.built_up_area || row.area_sqft || 0),
    nearbyLandmarks: row.nearby_landmarks || '',
    bedrooms: Number(row.bedrooms),
    bathrooms: Number(row.bathrooms),
    areaSqFt: Number(row.area_sqft),
    yearBuilt: Number(row.year_built),
    garage: Number(row.garage),
    lotSize: row.lot_size,
    featured: Boolean(row.featured),
    approvalStatus: row.approval_status || 'Approved',
    agentId: row.agent_id || '',
    images,
    gallery,
    amenities: row.amenities_json ? JSON.parse(row.amenities_json) : [],
    owner: {
      name: row.owner_name,
      agency: row.owner_agency,
      phone: row.owner_phone,
      email: row.owner_email,
      avatar: row.owner_avatar
    },
    dateAdded: row.created_at ? row.created_at.split(' ')[0] : ''
  };
}

/**
 * Main API Dispatcher
 */
export async function handleApiRequest(req, res, url, body) {
  const pathname = url.pathname;
  const method = req.method;

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    // ========================================================================
    // 1. AUTHENTICATION & SECURITY ENDPOINTS
    // ========================================================================
    if (pathname === '/api/auth/register' && method === 'POST') {
      const { name, email, password, phone = '' } = body || {};

      if (!name || !email || !password) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Name, email, and password are required.' }));
        return;
      }

      if (password.length < 6) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Password must be at least 6 characters.' }));
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existingUser = db.prepare('SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(name) = LOWER(?)')
        .get(normalizedEmail, name.trim());
      if (existingUser) {
        res.writeHead(409);
        res.end(JSON.stringify({ error: 'An account with this email or username already exists.' }));
        return;
      }

      const userId = `usr-${Date.now()}`;
      const { hash, salt } = hashPassword(password);

      // Public registration always assigns standard 'client' role and requires explicit Sign In afterward
      db.prepare(`
        INSERT INTO users (id, name, email, password_hash, salt, role, status, phone)
        VALUES (?, ?, ?, ?, ?, 'client', 'Active', ?)
      `).run(userId, name.trim(), normalizedEmail, hash, salt, phone.trim());

      const user = { id: userId, name: name.trim(), email: normalizedEmail, role: 'client', status: 'Active', phone: phone.trim() };

      res.writeHead(201);
      res.end(JSON.stringify({
        success: true,
        message: 'Account registered successfully! Please sign in with your email and password.',
        user
      }));
      return;
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      // Accepts either email or username in 'identifier' or 'email'
      const identifier = (body?.identifier || body?.username || body?.email || '').trim();
      const password = body?.password || '';

      if (!identifier || !password) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Username/Email and password are required.' }));
        return;
      }

      const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR LOWER(name) = LOWER(?)')
        .get(identifier, identifier);

      if (!user) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Invalid credentials. Account not found.' }));
        return;
      }

      if (user.status && user.status.toLowerCase() === 'suspended') {
        res.writeHead(403);
        res.end(JSON.stringify({ error: 'This account has been suspended. Contact the Super Admin.' }));
        return;
      }

      const valid = verifyPassword(password, user.password_hash, user.salt);
      if (!valid) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Incorrect password. Please try again.' }));
        return;
      }

      const { token } = createSession(user.id);
      const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status || 'Active',
        phone: user.phone,
        mustChangePassword: Boolean(user.must_change_password)
      };

      res.writeHead(200);
      res.end(JSON.stringify({ success: true, user: safeUser, token }));
      return;
    }

    if (pathname === '/api/auth/me' && method === 'GET') {
      const user = authenticateRequest(req);
      if (!user) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Unauthorized. Invalid or expired session.' }));
        return;
      }

      res.writeHead(200);
      res.end(JSON.stringify({ success: true, user }));
      return;
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      const authHeader = req.headers['authorization'] || '';
      if (authHeader.startsWith('Bearer ')) {
        deleteSession(authHeader.substring(7).trim());
      }
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, message: 'Signed out successfully.' }));
      return;
    }

    if (pathname === '/api/auth/change-password' && method === 'POST') {
      const authUser = authenticateRequest(req);
      if (!authUser) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Authentication required.' }));
        return;
      }

      const { currentPassword, newPassword } = body || {};
      if (!currentPassword || !newPassword) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Current password and new password are required.' }));
        return;
      }
      if (newPassword.length < 6) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'New password must be at least 6 characters.' }));
        return;
      }

      const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(authUser.id);
      if (!userRow || !verifyPassword(currentPassword, userRow.password_hash, userRow.salt)) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Current password is incorrect.' }));
        return;
      }

      const { hash, salt } = hashPassword(newPassword);
      db.prepare('UPDATE users SET password_hash = ?, salt = ?, must_change_password = 0 WHERE id = ?')
        .run(hash, salt, authUser.id);

      res.writeHead(200);
      res.end(JSON.stringify({ success: true, message: 'Password updated securely.' }));
      return;
    }

    // ========================================================================
    // 2. PROPERTIES ENDPOINTS
    // ========================================================================
    if (pathname === '/api/properties' && method === 'GET') {
      const params = url.searchParams;
      const search = params.get('search') || params.get('q') || '';
      const status = params.get('status') || 'All';
      const propertyType = params.get('propertyType') || 'All';
      const location = params.get('location') || 'All';
      const stateFilter = params.get('state') || 'All';
      const districtFilter = params.get('district') || 'All';
      const cityFilter = params.get('city') || 'All';
      const mandalFilter = params.get('mandal') || 'All';
      const localityFilter = params.get('locality') || 'All';
      const minPrice = params.get('minPrice');
      const maxPrice = params.get('maxPrice');
      const bedrooms = params.get('bedrooms');
      const sortBy = params.get('sortBy') || 'featured';
      const includeAll = params.get('includeAll') === 'true';

      const caller = authenticateRequest(req);
      const callerIsAdmin = caller && isAdminRole(caller.role);

      let sql = 'SELECT * FROM properties WHERE 1=1';
      const queryParams = [];

      // Only Super Admin / Admin requesting includeAll sees Pending/Rejected properties
      if (!(includeAll && callerIsAdmin)) {
        sql += " AND (approval_status = 'Approved' OR approval_status IS NULL)";
      }

      if (search.trim()) {
        sql += ' AND (LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(location) LIKE ? OR LOWER(locality) LIKE ? OR LOWER(mandal) LIKE ? OR LOWER(district) LIKE ? OR LOWER(city) LIKE ?)';
        const term = `%${search.trim().toLowerCase()}%`;
        queryParams.push(term, term, term, term, term, term, term);
      }
      if (status !== 'All') {
        sql += ' AND status = ?';
        queryParams.push(status);
      }
      if (propertyType !== 'All') {
        sql += ' AND property_type = ?';
        queryParams.push(propertyType);
      }
      if (location !== 'All') {
        sql += ' AND (LOWER(location) LIKE ? OR LOWER(city) LIKE ? OR LOWER(locality) LIKE ? OR LOWER(district) LIKE ?)';
        const locTerm = `%${location.trim().toLowerCase()}%`;
        queryParams.push(locTerm, locTerm, locTerm, locTerm);
      }
      if (stateFilter !== 'All') {
        sql += ' AND LOWER(state) = ?';
        queryParams.push(stateFilter.trim().toLowerCase());
      }
      if (districtFilter !== 'All') {
        sql += ' AND LOWER(district) = ?';
        queryParams.push(districtFilter.trim().toLowerCase());
      }
      if (cityFilter !== 'All') {
        sql += ' AND LOWER(city) = ?';
        queryParams.push(cityFilter.trim().toLowerCase());
      }
      if (mandalFilter !== 'All') {
        sql += ' AND LOWER(mandal) = ?';
        queryParams.push(mandalFilter.trim().toLowerCase());
      }
      if (localityFilter !== 'All') {
        sql += ' AND LOWER(locality) = ?';
        queryParams.push(localityFilter.trim().toLowerCase());
      }
      if (minPrice && !isNaN(Number(minPrice))) {
        sql += ' AND price >= ?';
        queryParams.push(Number(minPrice));
      }
      if (maxPrice && !isNaN(Number(maxPrice))) {
        sql += ' AND price <= ?';
        queryParams.push(Number(maxPrice));
      }
      if (bedrooms && bedrooms !== 'All' && !isNaN(Number(bedrooms))) {
        sql += ' AND bedrooms >= ?';
        queryParams.push(Number(bedrooms));
      }

      if (sortBy === 'price-asc') sql += ' ORDER BY price ASC';
      else if (sortBy === 'price-desc') sql += ' ORDER BY price DESC';
      else if (sortBy === 'newest') sql += ' ORDER BY created_at DESC';
      else if (sortBy === 'area-desc') sql += ' ORDER BY area_sqft DESC';
      else sql += ' ORDER BY featured DESC, created_at DESC';

      const rows = db.prepare(sql).all(...queryParams);
      res.writeHead(200);
      res.end(JSON.stringify(rows.map(formatPropertyRow)));
      return;
    }

    if (pathname === '/api/locations' && method === 'GET') {
      const rows = db.prepare(`
        SELECT DISTINCT state, district, city, mandal, locality
        FROM properties
        WHERE (approval_status = 'Approved' OR approval_status IS NULL)
        ORDER BY state ASC, district ASC, city ASC, mandal ASC, locality ASC
      `).all();
      res.writeHead(200);
      res.end(JSON.stringify(rows));
      return;
    }

    const propIdMatch = pathname.match(/^\/api\/properties\/([^/]+)$/);
    if (propIdMatch && method === 'GET') {
      const row = db.prepare('SELECT * FROM properties WHERE id = ?').get(propIdMatch[1]);
      if (!row) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Property not found.' }));
        return;
      }
      res.writeHead(200);
      res.end(JSON.stringify(formatPropertyRow(row)));
      return;
    }

    if (pathname === '/api/properties' && method === 'POST') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const prop = body || {};
      const stateVal = (prop.state || '').trim();
      const districtVal = (prop.district || '').trim();
      const cityVal = (prop.city || '').trim();
      const mandalVal = (prop.mandal || '').trim();
      const localityVal = (prop.locality || '').trim();
      const streetAreaVal = (prop.streetArea || prop.street_area || '').trim();
      const pinCodeVal = (prop.pinCode || prop.pin_code || '').trim();

      const composedLocation = (prop.location || '').trim() || [localityVal, cityVal || districtVal, stateVal].filter(Boolean).join(', ');
      if (!prop.title || !prop.price || !composedLocation) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Title, price, and location details are required.' }));
        return;
      }
      const composedAddress = (prop.address || '').trim() || [
        streetAreaVal,
        localityVal,
        mandalVal,
        districtVal ? `${districtVal} District` : cityVal,
        stateVal,
        pinCodeVal
      ].filter(Boolean).join(', ');

      const latNum = prop.latitude !== undefined && prop.latitude !== '' && prop.latitude !== null ? Number(prop.latitude) : null;
      const lngNum = prop.longitude !== undefined && prop.longitude !== '' && prop.longitude !== null ? Number(prop.longitude) : null;
      if ((latNum !== null && (Number.isNaN(latNum) || latNum < -90 || latNum > 90)) ||
          (lngNum !== null && (Number.isNaN(lngNum) || lngNum < -180 || lngNum > 180))) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Latitude must be between -90 and 90, and Longitude between -180 and 180.' }));
        return;
      }

      const id = prop.id || `prop-${Date.now()}`;
      const imagesArr = Array.isArray(prop.images) && prop.images.length > 0 ? prop.images : [];
      const galleryArr = Array.isArray(prop.gallery) && prop.gallery.length > 0
        ? prop.gallery
        : imagesArr.map((url, idx) => ({ label: idx === 0 ? 'Front Exterior View' : `Property View ${idx + 1}`, url }));
      const amenitiesJson = JSON.stringify(Array.isArray(prop.amenities) ? prop.amenities : [
        'Covered Parking', '24/7 Security', 'Power Backup'
      ]);

      const propTypeVal = prop.propertyType || prop.property_type || 'Independent House';
      const isPlotOrLand = propTypeVal === 'Residential Plot' || propTypeVal === 'Agricultural Land';

      db.prepare(`
        INSERT INTO properties (
          id, title, description, price, status, property_type, location, address,
          state, district, city, mandal, locality, street_area, pin_code, latitude, longitude,
          furnishing_status, built_up_area, nearby_landmarks,
          bedrooms, bathrooms, area_sqft, year_built, garage, lot_size, featured, approval_status, agent_id,
          images_json, gallery_json, amenities_json, owner_name, owner_agency, owner_phone, owner_email, owner_avatar, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        prop.title.trim(),
        prop.description || '',
        Number(prop.price),
        prop.status || 'For Sale',
        propTypeVal,
        composedLocation,
        composedAddress || composedLocation,
        stateVal,
        districtVal,
        cityVal,
        mandalVal,
        localityVal,
        streetAreaVal,
        pinCodeVal,
        latNum,
        lngNum,
        prop.furnishingStatus || prop.furnishing_status || (isPlotOrLand ? 'Open Land' : 'Semi-Furnished'),
        isPlotOrLand ? 0 : (Number(prop.builtUpArea || prop.built_up_area || prop.areaSqFt || prop.area_sqft) || 1500),
        (prop.nearbyLandmarks || prop.nearby_landmarks || '').trim(),
        isPlotOrLand ? 0 : (Number(prop.bedrooms) || 0),
        isPlotOrLand ? 0 : (Number(prop.bathrooms) || 0),
        Number(prop.areaSqFt || prop.area_sqft || prop.builtUpArea) || 1800,
        Number(prop.yearBuilt || prop.year_built) || new Date().getFullYear(),
        Number(prop.garage) || 0,
        prop.lotSize || prop.lot_size || '250 Sq. Yards',
        prop.featured ? 1 : 0,
        prop.approvalStatus || 'Approved',
        prop.agentId || 'agt-1',
        JSON.stringify(imagesArr),
        JSON.stringify(galleryArr),
        amenitiesJson,
        prop.owner?.name || prop.owner_name || 'Harshavardhan Reddy (Advisory Desk)',
        prop.owner?.agency || prop.owner_agency || 'Arunodaya Luxury Real Estate',
        prop.owner?.phone || prop.owner_phone || '9347440409',
        prop.owner?.email || prop.owner_email || 'info@arunodayarealestate.in',
        prop.owner?.avatar || prop.owner_avatar || '/assets/properties/Main%20photo.png',
        admin.id
      );

      const created = db.prepare('SELECT * FROM properties WHERE id = ?').get(id);
      res.writeHead(201);
      res.end(JSON.stringify(formatPropertyRow(created)));
      return;
    }

    if (propIdMatch && method === 'PUT') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const propId = propIdMatch[1];
      const prop = body || {};
      const existing = db.prepare('SELECT * FROM properties WHERE id = ?').get(propId);
      if (!existing) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Property not found.' }));
        return;
      }

      const nextState = prop.state !== undefined ? prop.state.trim() : (existing.state || '');
      const nextDistrict = prop.district !== undefined ? prop.district.trim() : (existing.district || '');
      const nextCity = prop.city !== undefined ? prop.city.trim() : (existing.city || '');
      const nextMandal = prop.mandal !== undefined ? prop.mandal.trim() : (existing.mandal || '');
      const nextLocality = prop.locality !== undefined ? prop.locality.trim() : (existing.locality || '');
      const nextStreet = (prop.streetArea ?? prop.street_area) !== undefined ? String(prop.streetArea ?? prop.street_area).trim() : (existing.street_area || '');
      const nextPin = (prop.pinCode ?? prop.pin_code) !== undefined ? String(prop.pinCode ?? prop.pin_code).trim() : (existing.pin_code || '');

      const nextLocation = (prop.location !== undefined && prop.location.trim())
        ? prop.location.trim()
        : ([nextLocality, nextCity || nextDistrict, nextState].filter(Boolean).join(', ') || existing.location);
      const nextAddress = (prop.address !== undefined && prop.address.trim())
        ? prop.address.trim()
        : ([nextStreet, nextLocality, nextMandal, nextDistrict ? `${nextDistrict} District` : nextCity, nextState, nextPin].filter(Boolean).join(', ') || existing.address);

      let nextLat = existing.latitude;
      let nextLng = existing.longitude;
      if (prop.latitude !== undefined) nextLat = (prop.latitude === '' || prop.latitude === null) ? null : Number(prop.latitude);
      if (prop.longitude !== undefined) nextLng = (prop.longitude === '' || prop.longitude === null) ? null : Number(prop.longitude);
      if ((nextLat !== null && (Number.isNaN(nextLat) || nextLat < -90 || nextLat > 90)) ||
          (nextLng !== null && (Number.isNaN(nextLng) || nextLng < -180 || nextLng > 180))) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid Latitude or Longitude values.' }));
        return;
      }

      const imagesJson = prop.images ? JSON.stringify(prop.images) : existing.images_json;
      const galleryJson = prop.gallery ? JSON.stringify(prop.gallery) : existing.gallery_json;
      const amenitiesJson = prop.amenities ? JSON.stringify(prop.amenities) : existing.amenities_json;

      db.prepare(`
        UPDATE properties SET
          title = ?, description = ?, price = ?, status = ?, property_type = ?,
          location = ?, address = ?, state = ?, district = ?, city = ?, mandal = ?, locality = ?,
          street_area = ?, pin_code = ?, latitude = ?, longitude = ?,
          furnishing_status = ?, built_up_area = ?, nearby_landmarks = ?,
          bedrooms = ?, bathrooms = ?, area_sqft = ?,
          year_built = ?, garage = ?, lot_size = ?, featured = ?, approval_status = ?, agent_id = ?,
          images_json = ?, gallery_json = ?, amenities_json = ?, owner_name = ?, owner_agency = ?,
          owner_phone = ?, owner_email = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(
        prop.title !== undefined ? prop.title.trim() : existing.title,
        prop.description !== undefined ? prop.description : existing.description,
        prop.price !== undefined ? Number(prop.price) : existing.price,
        prop.status !== undefined ? prop.status : existing.status,
        prop.propertyType || prop.property_type || existing.property_type,
        nextLocation,
        nextAddress,
        nextState,
        nextDistrict,
        nextCity,
        nextMandal,
        nextLocality,
        nextStreet,
        nextPin,
        nextLat,
        nextLng,
        prop.furnishingStatus ?? prop.furnishing_status ?? existing.furnishing_status ?? 'Semi-Furnished',
        prop.builtUpArea !== undefined ? Number(prop.builtUpArea) : (existing.built_up_area ?? existing.area_sqft),
        prop.nearbyLandmarks ?? prop.nearby_landmarks ?? existing.nearby_landmarks ?? '',
        prop.bedrooms !== undefined ? Number(prop.bedrooms) : existing.bedrooms,
        prop.bathrooms !== undefined ? Number(prop.bathrooms) : existing.bathrooms,
        prop.areaSqFt !== undefined ? Number(prop.areaSqFt) : existing.area_sqft,
        prop.yearBuilt !== undefined ? Number(prop.yearBuilt) : existing.year_built,
        prop.garage !== undefined ? Number(prop.garage) : existing.garage,
        prop.lotSize !== undefined ? prop.lotSize : existing.lot_size,
        prop.featured !== undefined ? (prop.featured ? 1 : 0) : existing.featured,
        prop.approvalStatus !== undefined ? prop.approvalStatus : (existing.approval_status || 'Approved'),
        prop.agentId !== undefined ? prop.agentId : existing.agent_id,
        imagesJson,
        galleryJson,
        amenitiesJson,
        prop.owner?.name || prop.owner_name || existing.owner_name,
        prop.owner?.agency || prop.owner_agency || existing.owner_agency,
        prop.owner?.phone || prop.owner_phone || existing.owner_phone,
        prop.owner?.email || prop.owner_email || existing.owner_email,
        propId
      );

      const updated = db.prepare('SELECT * FROM properties WHERE id = ?').get(propId);
      res.writeHead(200);
      res.end(JSON.stringify(formatPropertyRow(updated)));
      return;
    }

    const propApprovalMatch = pathname.match(/^\/api\/properties\/([^/]+)\/approval$/);
    if (propApprovalMatch && method === 'PATCH') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const propId = propApprovalMatch[1];
      const { approvalStatus } = body || {};
      if (!['Approved', 'Pending', 'Rejected'].includes(approvalStatus)) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid approval status.' }));
        return;
      }

      db.prepare('UPDATE properties SET approval_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(approvalStatus, propId);
      const updated = db.prepare('SELECT * FROM properties WHERE id = ?').get(propId);
      res.writeHead(200);
      res.end(JSON.stringify(formatPropertyRow(updated)));
      return;
    }

    if (propIdMatch && method === 'DELETE') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const propId = propIdMatch[1];
      db.prepare('DELETE FROM properties WHERE id = ?').run(propId);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, id: propId }));
      return;
    }

    // ========================================================================
    // 3. FAVORITES ENDPOINTS (Strict Per-User Isolation, Explicit Click Only)
    // ========================================================================
    if (pathname === '/api/favorites' && method === 'GET') {
      const user = authenticateRequest(req);
      if (!user) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Authentication required to access saved favourites.' }));
        return;
      }

      const rows = db.prepare(`
        SELECT p.* FROM favorites f
        JOIN properties p ON f.property_id = p.id
        WHERE f.user_id = ?
        ORDER BY f.created_at DESC
      `).all(user.id);
      const properties = rows.map(formatPropertyRow);
      res.writeHead(200);
      res.end(JSON.stringify({ favoriteIds: properties.map(p => p.id), properties }));
      return;
    }

    const favMatch = pathname.match(/^\/api\/favorites\/([^/]+)$/);
    if (favMatch && method === 'POST') {
      const user = authenticateRequest(req);
      if (!user) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Authentication required to save favourites.' }));
        return;
      }

      const propertyId = favMatch[1];
      const propExists = db.prepare('SELECT id FROM properties WHERE id = ?').get(propertyId);
      if (!propExists) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Property not found.' }));
        return;
      }

      const check = db.prepare('SELECT id FROM favorites WHERE user_id = ? AND property_id = ?').get(user.id, propertyId);
      if (check) {
        db.prepare('DELETE FROM favorites WHERE id = ?').run(check.id);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, action: 'removed', propertyId }));
      } else {
        db.prepare('INSERT INTO favorites (user_id, property_id) VALUES (?, ?)').run(user.id, propertyId);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, action: 'added', propertyId }));
      }
      return;
    }

    if (favMatch && method === 'DELETE') {
      const user = authenticateRequest(req);
      if (!user) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Authentication required.' }));
        return;
      }
      db.prepare('DELETE FROM favorites WHERE user_id = ? AND property_id = ?').run(user.id, favMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, propertyId: favMatch[1] }));
      return;
    }

    if (pathname === '/api/favorites' && method === 'DELETE') {
      const user = authenticateRequest(req);
      if (!user) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Authentication required.' }));
        return;
      }
      db.prepare('DELETE FROM favorites WHERE user_id = ?').run(user.id);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true }));
      return;
    }

    // ========================================================================
    // 4. BUYER INQUIRIES & GENERAL CONTACT ENDPOINTS
    // ========================================================================
    if (pathname === '/api/inquiries' && method === 'POST') {
      const {
        propertyId = null,
        propertyTitle = 'General Consultation',
        inquiryType = 'Buyer',
        senderName,
        senderEmail,
        senderPhone = '',
        tourDate = '',
        tourType = 'In-Person Private Tour',
        message
      } = body || {};

      if (!senderName || !senderEmail || !message) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Sender name, email, and message are required.' }));
        return;
      }

      const user = authenticateRequest(req);
      const info = db.prepare(`
        INSERT INTO inquiries (
          property_id, property_title, user_id, inquiry_type, sender_name, sender_email, sender_phone, tour_date, tour_type, message, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')
      `).run(
        propertyId,
        propertyTitle,
        user ? user.id : null,
        inquiryType,
        senderName.trim(),
        senderEmail.trim(),
        senderPhone.trim(),
        tourDate,
        tourType,
        message.trim()
      );

      res.writeHead(201);
      res.end(JSON.stringify({
        success: true,
        id: Number(info.lastInsertRowid),
        message: 'Inquiry registered and dispatched to Arunodaya Advisory successfully.'
      }));
      return;
    }

    if (pathname === '/api/inquiries' && method === 'GET') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const inquiries = db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all();
      res.writeHead(200);
      res.end(JSON.stringify(inquiries));
      return;
    }

    const inqMatch = pathname.match(/^\/api\/inquiries\/(\d+)$/);
    if (inqMatch && method === 'PATCH') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const existing = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(inqMatch[1]);
      if (!existing) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Inquiry not found.' }));
        return;
      }
      const { status, adminResponse } = body || {};
      const nextStatus = status ?? existing.status;
      const nextResp = adminResponse !== undefined ? String(adminResponse) : (existing.admin_response || '');
      db.prepare('UPDATE inquiries SET status = ?, admin_response = ? WHERE id = ?').run(nextStatus, nextResp, inqMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, inquiryId: inqMatch[1], status: nextStatus, admin_response: nextResp }));
      return;
    }

    if (inqMatch && method === 'DELETE') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      db.prepare('DELETE FROM inquiries WHERE id = ?').run(inqMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true }));
      return;
    }

    // ========================================================================
    // 4B. PROPERTY PURCHASE / VISIT REQUESTS (CLIENT <-> ADMIN WORKFLOW)
    // ========================================================================
    const formatPropertyRequest = (row) => {
      if (!row) return null;
      let slots = [];
      if (row.status === 'Approved' && row.visit_time_slots) {
        try {
          const parsed = JSON.parse(row.visit_time_slots);
          slots = Array.isArray(parsed) ? parsed.filter(Boolean) : [];
        } catch {
          slots = String(row.visit_time_slots).split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
        }
      }
      return {
        id: Number(row.id),
        property_id: row.property_id,
        property_title: row.property_title,
        user_id: row.user_id,
        client_name: row.client_name,
        client_email: row.client_email,
        client_phone: row.client_phone || '',
        message: row.message,
        status: row.status || 'Pending',
        visit_date: row.status === 'Approved' ? (row.visit_date || '') : '',
        visit_time_slots: slots,
        visit_time_slots_text: slots.join(', '),
        admin_note: row.admin_note || '',
        reviewed_by: row.reviewed_by || '',
        reviewed_at: row.reviewed_at || null,
        created_at: row.created_at || '',
        updated_at: row.updated_at || ''
      };
    };

    if (pathname === '/api/property-requests' && method === 'POST') {
      const user = authenticateRequest(req);
      if (!user) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Please sign in with your Client Account to submit a property request.' }));
        return;
      }

      const { propertyId, message = '', clientPhone = '' } = body || {};
      const cleanPropId = String(propertyId || '').trim();
      const cleanMessage = String(message || '').trim();

      if (!cleanPropId || !cleanMessage) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Property ID and message are required.' }));
        return;
      }

      const propRow = db.prepare('SELECT id, title FROM properties WHERE id = ?').get(cleanPropId);
      if (!propRow) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Property not found.' }));
        return;
      }

      const existingActive = db.prepare(`
        SELECT * FROM property_requests
        WHERE user_id = ? AND property_id = ? AND status IN ('Pending', 'Approved')
        ORDER BY id DESC LIMIT 1
      `).get(user.id, cleanPropId);

      if (existingActive) {
        res.writeHead(409);
        res.end(JSON.stringify({
          error: existingActive.status === 'Approved'
            ? 'Your request for this property has already been approved.'
            : 'You have already submitted a request for this property. It is currently pending admin review.',
          request: formatPropertyRequest(existingActive)
        }));
        return;
      }

      const dbUser = db.prepare('SELECT id, name, email, phone FROM users WHERE id = ?').get(user.id);
      const finalName = (dbUser?.name || user.name || '').trim();
      const finalEmail = (dbUser?.email || user.email || '').trim();
      const finalPhone = String(dbUser?.phone || clientPhone || '').trim();

      const info = db.prepare(`
        INSERT INTO property_requests (
          property_id, property_title, user_id, client_name, client_email, client_phone, message, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')
      `).run(cleanPropId, propRow.title, user.id, finalName, finalEmail, finalPhone, cleanMessage);

      const created = db.prepare('SELECT * FROM property_requests WHERE id = ?').get(info.lastInsertRowid);
      res.writeHead(201);
      res.end(JSON.stringify({
        success: true,
        message: 'Property request submitted successfully. Awaiting admin review.',
        request: formatPropertyRequest(created)
      }));
      return;
    }

    if (pathname === '/api/property-requests/my' && method === 'GET') {
      const user = authenticateRequest(req);
      if (!user) {
        res.writeHead(401);
        res.end(JSON.stringify({ error: 'Authentication required.' }));
        return;
      }

      const propId = (url.searchParams.get('propertyId') || '').trim();
      const rows = propId
        ? db.prepare('SELECT * FROM property_requests WHERE user_id = ? AND property_id = ? ORDER BY id DESC').all(user.id, propId)
        : db.prepare('SELECT * FROM property_requests WHERE user_id = ? ORDER BY id DESC').all(user.id);

      const formatted = rows.map(formatPropertyRequest);
      res.writeHead(200);
      res.end(JSON.stringify({
        requests: formatted,
        latestRequest: formatted[0] || null
      }));
      return;
    }

    if (pathname === '/api/property-requests' && method === 'GET') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const statusFilter = (url.searchParams.get('status') || '').trim();
      const rows = statusFilter && statusFilter !== 'All'
        ? db.prepare('SELECT * FROM property_requests WHERE status = ? ORDER BY created_at DESC, id DESC').all(statusFilter)
        : db.prepare("SELECT * FROM property_requests ORDER BY CASE WHEN status = 'Pending' THEN 0 ELSE 1 END, created_at DESC, id DESC").all();
      res.writeHead(200);
      res.end(JSON.stringify(rows.map(formatPropertyRequest)));
      return;
    }

    const propReqMatch = pathname.match(/^\/api\/property-requests\/(\d+)$/);
    if (propReqMatch && method === 'PATCH') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const reqId = propReqMatch[1];
      const existing = db.prepare('SELECT * FROM property_requests WHERE id = ?').get(reqId);
      if (!existing) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Property request not found.' }));
        return;
      }

      const rawDecision = String(body?.decision || body?.status || '').trim();
      if (rawDecision !== 'Approved' && rawDecision !== 'Rejected') {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Decision must be Approved or Rejected.' }));
        return;
      }

      const adminNote = String(body?.adminNote || '').trim();

      if (rawDecision === 'Approved') {
        const visitDate = String(body?.visitDate || '').trim();
        const rawSlots = body?.visitTimeSlots;
        const slotsList = Array.isArray(rawSlots)
          ? rawSlots.map(s => String(s).trim()).filter(Boolean)
          : String(rawSlots || '').split(/[\n,]+/).map(s => s.trim()).filter(Boolean);

        if (!visitDate || slotsList.length === 0) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'Visit date and at least one visiting time slot are required to approve a request.' }));
          return;
        }

        db.prepare(`
          UPDATE property_requests
          SET status = 'Approved',
              visit_date = ?,
              visit_time_slots = ?,
              admin_note = ?,
              reviewed_by = ?,
              reviewed_at = CURRENT_TIMESTAMP,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(visitDate, JSON.stringify(slotsList), adminNote, admin.name || 'Admin', reqId);
      } else {
        db.prepare(`
          UPDATE property_requests
          SET status = 'Rejected',
              visit_date = '',
              visit_time_slots = '[]',
              admin_note = ?,
              reviewed_by = ?,
              reviewed_at = CURRENT_TIMESTAMP,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(adminNote, admin.name || 'Admin', reqId);
      }

      const updated = db.prepare('SELECT * FROM property_requests WHERE id = ?').get(reqId);
      res.writeHead(200);
      res.end(JSON.stringify({
        success: true,
        request: formatPropertyRequest(updated)
      }));
      return;
    }

    if (propReqMatch && method === 'DELETE') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      db.prepare('DELETE FROM property_requests WHERE id = ?').run(propReqMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true }));
      return;
    }

    // ========================================================================
    // 5. SELLER INQUIRIES & LISTING SUBMISSIONS ENDPOINTS
    // ========================================================================
    if (pathname === '/api/seller-inquiries' && method === 'POST') {
      const {
        sellerName, sellerEmail, sellerPhone = '',
        propertyTitle, propertyType = 'Villa', location, address = '',
        expectedPrice, bedrooms = 4, bathrooms = 4, areaSqFt = 4000,
        description = '', imageUrl = ''
      } = body || {};

      if (!sellerName || !sellerEmail || !propertyTitle || !location || !expectedPrice) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Seller details, property title, location, and expected price are required.' }));
        return;
      }

      const info = db.prepare(`
        INSERT INTO seller_inquiries (
          seller_name, seller_email, seller_phone, property_title, property_type,
          location, address, expected_price, bedrooms, bathrooms, area_sqft,
          description, image_url, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending Review')
      `).run(
        sellerName.trim(), sellerEmail.trim(), sellerPhone.trim(),
        propertyTitle.trim(), propertyType, location.trim(), address.trim() || location.trim(),
        Number(expectedPrice), Number(bedrooms) || 3, Number(bathrooms) || 3, Number(areaSqFt) || 3000,
        description.trim(), imageUrl.trim()
      );

      res.writeHead(201);
      res.end(JSON.stringify({
        success: true,
        id: info.lastInsertRowid,
        message: 'Your property submission has been received for Super Admin review.'
      }));
      return;
    }

    if (pathname === '/api/seller-inquiries' && method === 'GET') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const rows = db.prepare('SELECT * FROM seller_inquiries ORDER BY created_at DESC').all();
      res.writeHead(200);
      res.end(JSON.stringify(rows));
      return;
    }

    // ========================================================================
    // IMAGE UPLOAD (ADMIN ONLY - SAVES LOCALLY IN public/assets/properties/uploads)
    // ========================================================================
    if (pathname === '/api/upload-image' && method === 'POST') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const { filename, dataUrl } = body || {};
      if (!dataUrl || typeof dataUrl !== 'string') {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Image dataUrl is required.' }));
        return;
      }
      const m = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
      if (!m) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Unsupported image format. Please upload JPG, PNG, or WEBP.' }));
        return;
      }
      const ext = m[1].toLowerCase() === 'jpeg' ? 'jpg' : m[1].toLowerCase();
      const buf = Buffer.from(m[2], 'base64');
      if (buf.length > 5 * 1024 * 1024) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Uploaded image must be under 5 MB.' }));
        return;
      }
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      const baseSlug = String(filename || 'property')
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, '-')
        .slice(0, 32) || 'property';
      const safeName = `${baseSlug}-${Date.now()}.${ext}`;
      fs.writeFileSync(path.join(UPLOAD_DIR, safeName), buf);
      res.writeHead(201);
      res.end(JSON.stringify({ url: `/assets/properties/uploads/${safeName}` }));
      return;
    }

    const sellerMatch = pathname.match(/^\/api\/seller-inquiries\/(\d+)$/);
    if (sellerMatch && method === 'PATCH') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const sellerId = sellerMatch[1];
      const { status, action, adminResponse } = body || {};

      const sellerRow = db.prepare('SELECT * FROM seller_inquiries WHERE id = ?').get(sellerId);
      if (!sellerRow) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Seller inquiry not found.' }));
        return;
      }

      if (action === 'approve_publish') {
        const newPropId = `prop-${Date.now()}`;
        const imagesJson = JSON.stringify(sellerRow.image_url ? [sellerRow.image_url] : []);
        const amenitiesJson = JSON.stringify(['Private Garden', 'Vaastu Compliant', '24/7 Security', 'Covered Parking']);

        db.prepare(`
          INSERT INTO properties (
            id, title, description, price, status, property_type, location, address,
            bedrooms, bathrooms, area_sqft, year_built, garage, lot_size, featured, approval_status,
            images_json, amenities_json, owner_name, owner_agency, owner_phone, owner_email, created_by
          ) VALUES (?, ?, ?, ?, 'For Sale', ?, ?, ?, ?, ?, ?, 2024, 2, '400 Sq. Yards', 0, 'Approved', ?, ?, ?, 'Arunodaya Advisory (Sample Portfolio)', ?, ?, ?)
        `).run(
          newPropId,
          sellerRow.property_title,
          sellerRow.description || 'Residential listing submitted via Arunodaya Seller Advisory.',
          Number(sellerRow.expected_price),
          sellerRow.property_type,
          sellerRow.location,
          sellerRow.address || sellerRow.location,
          sellerRow.bedrooms || 3,
          sellerRow.bathrooms || 3,
          sellerRow.area_sqft || 3000,
          imagesJson,
          amenitiesJson,
          sellerRow.seller_name,
          sellerRow.seller_phone || '9347440409',
          sellerRow.seller_email,
          admin.id
        );

        const nextResp = adminResponse !== undefined ? String(adminResponse) : (sellerRow.admin_response || 'Approved and published to live portfolio.');
        db.prepare("UPDATE seller_inquiries SET status = 'Approved', admin_response = ? WHERE id = ?").run(nextResp, sellerId);
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, status: 'Approved', publishedPropertyId: newPropId, admin_response: nextResp }));
        return;
      }

      const nextStatus = status ?? sellerRow.status;
      const nextResp = adminResponse !== undefined ? String(adminResponse) : (sellerRow.admin_response || '');
      db.prepare('UPDATE seller_inquiries SET status = ?, admin_response = ? WHERE id = ?').run(nextStatus, nextResp, sellerId);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, status: nextStatus, admin_response: nextResp }));
      return;
    }

    if (sellerMatch && method === 'DELETE') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      db.prepare('DELETE FROM seller_inquiries WHERE id = ?').run(sellerMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true }));
      return;
    }

    // ========================================================================
    // 6. AGENTS ENDPOINTS
    // ========================================================================
    if (pathname === '/api/agents' && method === 'GET') {
      const includeAll = url.searchParams.get('includeAll') === 'true';
      const caller = authenticateRequest(req);
      const callerIsAdmin = caller && isAdminRole(caller.role);

      const sql = (includeAll && callerIsAdmin)
        ? 'SELECT * FROM agents ORDER BY created_at DESC'
        : "SELECT * FROM agents WHERE status = 'Active' ORDER BY rating DESC";
      const agents = db.prepare(sql).all();
      res.writeHead(200);
      res.end(JSON.stringify(agents));
      return;
    }

    if (pathname === '/api/agents' && method === 'POST') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const a = body || {};
      if (!a.name || !a.email) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Agent name and email are required.' }));
        return;
      }
      const id = `agt-${Date.now()}`;
      db.prepare(`
        INSERT INTO agents (id, name, title, email, phone, specialty, experience_years, rating, deals_closed, avatar, bio, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        a.name.trim(),
        a.title || 'Luxury Property Advisor',
        a.email.trim().toLowerCase(),
        a.phone || '',
        a.specialty || 'Luxury Estates',
        Number(a.experience_years) || 5,
        Number(a.rating) || 4.9,
        Number(a.deals_closed) || 0,
        a.avatar || '/assets/properties/Main%20photo.png',
        a.bio || '',
        a.status || 'Active'
      );
      const created = db.prepare('SELECT * FROM agents WHERE id = ?').get(id);
      res.writeHead(201);
      res.end(JSON.stringify(created));
      return;
    }

    const agentMatch = pathname.match(/^\/api\/agents\/([^/]+)$/);
    if (agentMatch && method === 'PUT') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const existing = db.prepare('SELECT * FROM agents WHERE id = ?').get(agentMatch[1]);
      if (!existing) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Agent not found.' }));
        return;
      }
      const a = body || {};
      db.prepare(`
        UPDATE agents SET name=?, title=?, email=?, phone=?, specialty=?, experience_years=?, rating=?, deals_closed=?, avatar=?, bio=?, status=?
        WHERE id=?
      `).run(
        a.name ?? existing.name,
        a.title ?? existing.title,
        a.email ?? existing.email,
        a.phone ?? existing.phone,
        a.specialty ?? existing.specialty,
        a.experience_years !== undefined ? Number(a.experience_years) : existing.experience_years,
        a.rating !== undefined ? Number(a.rating) : existing.rating,
        a.deals_closed !== undefined ? Number(a.deals_closed) : existing.deals_closed,
        a.avatar ?? existing.avatar,
        a.bio ?? existing.bio,
        a.status ?? existing.status,
        agentMatch[1]
      );
      const updated = db.prepare('SELECT * FROM agents WHERE id = ?').get(agentMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify(updated));
      return;
    }

    if (agentMatch && method === 'DELETE') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      db.prepare('DELETE FROM agents WHERE id = ?').run(agentMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true }));
      return;
    }

    // ========================================================================
    // 7. ADMIN USERS MANAGEMENT ENDPOINTS
    // ========================================================================
    if (pathname === '/api/admin/users' && method === 'GET') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const users = db.prepare('SELECT id, name, email, role, status, phone, created_at FROM users ORDER BY created_at DESC').all();
      res.writeHead(200);
      res.end(JSON.stringify(users));
      return;
    }

    if (pathname === '/api/admin/users' && method === 'POST') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const { name, email, password, role = 'client', phone = '', status = 'Active' } = body || {};
      if (!name || !email || !password) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Name, email, and password are required.' }));
        return;
      }
      const normalizedEmail = email.trim().toLowerCase();
      const exists = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(normalizedEmail);
      if (exists) {
        res.writeHead(409);
        res.end(JSON.stringify({ error: 'User with this email already exists.' }));
        return;
      }
      const id = `usr-${Date.now()}`;
      const { hash, salt } = hashPassword(password);
      db.prepare(`
        INSERT INTO users (id, name, email, password_hash, salt, role, status, phone)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, name.trim(), normalizedEmail, hash, salt, role, status, phone.trim());

      const created = db.prepare('SELECT id, name, email, role, status, phone, created_at FROM users WHERE id = ?').get(id);
      res.writeHead(201);
      res.end(JSON.stringify(created));
      return;
    }

    const userMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)$/);
    if (userMatch && method === 'PATCH') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const targetId = userMatch[1];
      const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
      if (!existing) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'User not found.' }));
        return;
      }
      const { role, status, name, phone } = body || {};
      if (targetId === admin.id && status === 'Suspended') {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'You cannot suspend the active Super Admin account.' }));
        return;
      }
      db.prepare('UPDATE users SET role=?, status=?, name=?, phone=? WHERE id=?').run(
        role ?? existing.role,
        status ?? existing.status,
        name ?? existing.name,
        phone ?? existing.phone,
        targetId
      );
      const updated = db.prepare('SELECT id, name, email, role, status, phone, created_at FROM users WHERE id = ?').get(targetId);
      res.writeHead(200);
      res.end(JSON.stringify(updated));
      return;
    }

    if (userMatch && method === 'DELETE') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      if (userMatch[1] === admin.id || userMatch[1] === 'usr-super-admin') {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Super Admin account cannot be deleted.' }));
        return;
      }
      db.prepare('DELETE FROM users WHERE id = ?').run(userMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true }));
      return;
    }

    // ========================================================================
    // 8. SALES & RENTAL MANAGEMENT (TRANSACTIONS)
    // ========================================================================
    if (pathname === '/api/admin/transactions' && method === 'GET') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const type = url.searchParams.get('type');
      const rows = type
        ? db.prepare('SELECT * FROM transactions WHERE transaction_type = ? ORDER BY created_at DESC').all(type)
        : db.prepare('SELECT * FROM transactions ORDER BY created_at DESC').all();
      res.writeHead(200);
      res.end(JSON.stringify(rows));
      return;
    }

    if (pathname === '/api/admin/transactions' && method === 'POST') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const t = body || {};
      if (!t.transactionType || !t.propertyTitle || !t.clientName || !t.amount) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Transaction type, property, client name, and amount are required.' }));
        return;
      }
      const info = db.prepare(`
        INSERT INTO transactions (
          transaction_type, property_id, property_title, client_name, client_email,
          agent_name, amount, commission, start_date, end_date, status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        t.transactionType,
        t.propertyId || null,
        t.propertyTitle,
        t.clientName.trim(),
        t.clientEmail || '',
        t.agentName || 'Victoria Montgomery',
        Number(t.amount),
        Number(t.commission) || Math.round(Number(t.amount) * 0.03),
        t.startDate || new Date().toISOString().split('T')[0],
        t.endDate || null,
        t.status || (t.transactionType === 'Rent' ? 'Active' : 'In Escrow'),
        t.notes || ''
      );
      const created = db.prepare('SELECT * FROM transactions WHERE id = ?').get(info.lastInsertRowid);
      res.writeHead(201);
      res.end(JSON.stringify(created));
      return;
    }

    const txMatch = pathname.match(/^\/api\/admin\/transactions\/(\d+)$/);
    if (txMatch && method === 'PATCH') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const { status, notes } = body || {};
      const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(txMatch[1]);
      if (!existing) {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Record not found.' }));
        return;
      }
      db.prepare('UPDATE transactions SET status = ?, notes = ? WHERE id = ?')
        .run(status ?? existing.status, notes ?? existing.notes, txMatch[1]);
      const updated = db.prepare('SELECT * FROM transactions WHERE id = ?').get(txMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify(updated));
      return;
    }

    if (txMatch && method === 'DELETE') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      db.prepare('DELETE FROM transactions WHERE id = ?').run(txMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true }));
      return;
    }

    // ========================================================================
    // 9. REVIEWS & FEEDBACK ENDPOINTS
    // ========================================================================
    if (pathname === '/api/reviews' && method === 'GET') {
      const includeAll = url.searchParams.get('includeAll') === 'true';
      const caller = authenticateRequest(req);
      const callerIsAdmin = caller && isAdminRole(caller.role);

      const sql = (includeAll && callerIsAdmin)
        ? 'SELECT * FROM reviews ORDER BY created_at DESC'
        : "SELECT * FROM reviews WHERE status = 'Published' ORDER BY created_at DESC";
      res.writeHead(200);
      res.end(JSON.stringify(db.prepare(sql).all()));
      return;
    }

    if (pathname === '/api/reviews' && method === 'POST') {
      const { reviewerName, reviewerRole = 'Private Client', propertyId = null, propertyTitle = '', rating = 5, comment } = body || {};
      if (!reviewerName || !comment) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Name and review comment are required.' }));
        return;
      }
      const info = db.prepare(`
        INSERT INTO reviews (reviewer_name, reviewer_role, property_id, property_title, rating, comment, avatar, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'Published')
      `).run(
        reviewerName.trim(),
        reviewerRole.trim(),
        propertyId,
        propertyTitle,
        Math.min(5, Math.max(1, Number(rating) || 5)),
        comment.trim(),
        '/assets/properties/Main%20photo.png'
      );
      const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(info.lastInsertRowid);
      res.writeHead(201);
      res.end(JSON.stringify(created));
      return;
    }

    const revMatch = pathname.match(/^\/api\/reviews\/(\d+)$/);
    if (revMatch && method === 'PATCH') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const { status } = body || {};
      db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(status, revMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, id: revMatch[1], status }));
      return;
    }

    if (revMatch && method === 'DELETE') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      db.prepare('DELETE FROM reviews WHERE id = ?').run(revMatch[1]);
      res.writeHead(200);
      res.end(JSON.stringify({ success: true }));
      return;
    }

    // ========================================================================
    // 10. WEBSITE SETTINGS ENDPOINTS
    // ========================================================================
    if (pathname === '/api/settings' && method === 'GET') {
      const rows = db.prepare('SELECT key, value FROM site_settings').all();
      const settingsObj = {};
      for (const r of rows) settingsObj[r.key] = r.value;
      res.writeHead(200);
      res.end(JSON.stringify(settingsObj));
      return;
    }

    if (pathname === '/api/settings' && method === 'PUT') {
      const admin = requireAdmin(req, res);
      if (!admin) return;
      const updates = body || {};
      const stmt = db.prepare(`
        INSERT INTO site_settings (key, value, updated_at)
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
      `);
      for (const [k, v] of Object.entries(updates)) {
        stmt.run(k, String(v));
      }
      const rows = db.prepare('SELECT key, value FROM site_settings').all();
      const settingsObj = {};
      for (const r of rows) settingsObj[r.key] = r.value;
      res.writeHead(200);
      res.end(JSON.stringify({ success: true, settings: settingsObj }));
      return;
    }

    // ========================================================================
    // 11. ADMIN REAL-TIME ANALYTICS & DASHBOARD STATISTICS
    // ========================================================================
    if (pathname === '/api/admin/stats' && method === 'GET') {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      const totalCount = db.prepare('SELECT COUNT(*) as count FROM properties').get().count;
      const approvedCount = db.prepare("SELECT COUNT(*) as count FROM properties WHERE approval_status = 'Approved' OR approval_status IS NULL").get().count;
      const pendingCount = db.prepare("SELECT COUNT(*) as count FROM properties WHERE approval_status = 'Pending'").get().count;
      const rejectedCount = db.prepare("SELECT COUNT(*) as count FROM properties WHERE approval_status = 'Rejected'").get().count;

      const forSaleCount = db.prepare("SELECT COUNT(*) as count FROM properties WHERE status = 'For Sale'").get().count;
      const forRentCount = db.prepare("SELECT COUNT(*) as count FROM properties WHERE status = 'For Rent'").get().count;
      const totalValuation = db.prepare("SELECT COALESCE(SUM(price), 0) as total FROM properties WHERE status = 'For Sale'").get().total;
      const avgPrice = forSaleCount > 0 ? Math.round(totalValuation / forSaleCount) : 0;

      const totalBuyerInquiries = db.prepare('SELECT COUNT(*) as count FROM inquiries').get().count;
      const newBuyerInquiries = db.prepare("SELECT COUNT(*) as count FROM inquiries WHERE status = 'New'").get().count;
      const totalSellerInquiries = db.prepare('SELECT COUNT(*) as count FROM seller_inquiries').get().count;
      const pendingSellerInquiries = db.prepare("SELECT COUNT(*) as count FROM seller_inquiries WHERE status = 'Pending Review'").get().count;
      const totalPropertyRequests = db.prepare('SELECT COUNT(*) as count FROM property_requests').get().count;
      const pendingPropertyRequests = db.prepare("SELECT COUNT(*) as count FROM property_requests WHERE status = 'Pending'").get().count;
      const totalBuyers = db.prepare("SELECT COUNT(*) as count FROM users WHERE LOWER(role) = 'client'").get().count;
      const totalSellers = db.prepare('SELECT COUNT(DISTINCT LOWER(seller_email)) as count FROM seller_inquiries').get().count;
      const pendingInquiries = newBuyerInquiries + pendingSellerInquiries;

      const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
      const totalAgents = db.prepare("SELECT COUNT(*) as count FROM agents WHERE status = 'Active'").get().count;
      const totalFavorites = db.prepare('SELECT COUNT(*) as count FROM favorites').get().count;

      const closedSalesRevenue = db.prepare("SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE transaction_type = 'Sale' AND status = 'Closed'").get().total;
      const escrowSalesVolume = db.prepare("SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE transaction_type = 'Sale' AND status = 'In Escrow'").get().total;
      const activeRentMonthly = db.prepare("SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE transaction_type = 'Rent' AND status = 'Active'").get().total;
      const totalCommission = db.prepare("SELECT COALESCE(SUM(commission), 0) as total FROM transactions WHERE status != 'Cancelled'").get().total;

      const totalReviews = db.prepare('SELECT COUNT(*) as count FROM reviews').get().count;
      const avgRatingRow = db.prepare("SELECT COALESCE(AVG(rating), 5) as avg FROM reviews WHERE status = 'Published'").get();
      const avgRating = Number((avgRatingRow?.avg || 5).toFixed(2));

      const byType = db.prepare(`
        SELECT property_type as type, COUNT(*) as count, COALESCE(SUM(price), 0) as totalValue
        FROM properties GROUP BY property_type ORDER BY count DESC
      `).all();

      const byLocation = db.prepare(`
        SELECT location, COUNT(*) as count, COALESCE(SUM(price), 0) as totalValue
        FROM properties GROUP BY location ORDER BY count DESC
      `).all();

      res.writeHead(200);
      res.end(JSON.stringify({
        totalCount,
        approvedCount,
        pendingCount,
        rejectedCount,
        forSaleCount,
        forRentCount,
        totalValuation,
        avgPrice,
        totalBuyerInquiries,
        newBuyerInquiries,
        totalSellerInquiries,
        pendingSellerInquiries,
        totalPropertyRequests,
        pendingPropertyRequests,
        totalBuyers,
        totalSellers,
        pendingInquiries,
        totalUsers,
        totalAgents,
        totalFavorites,
        closedSalesRevenue,
        escrowSalesVolume,
        activeRentMonthly,
        totalCommission,
        totalReviews,
        avgRating,
        byType,
        byLocation
      }));
      return;
    }

    res.writeHead(404);
    res.end(JSON.stringify({ error: `Endpoint ${method} ${pathname} not found.` }));
  } catch (err) {
    console.error('[API Error]', err);
    res.writeHead(500);
    res.end(JSON.stringify({ error: 'Internal Server Error', message: err.message }));
  }
}
