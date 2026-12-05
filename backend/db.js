// ============================================================================
// ARUNODAYA LUXURY REAL ESTATE | SQLite Relational Database Engine
// Powered by Node.js built-in node:sqlite (ACID compliant, zero external deps)
// ============================================================================

import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPassword } from './auth.js';
import { generateSouthIndiaCatalog } from './southIndiaCatalog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '..', 'realestate.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

/**
 * Helper to safely add columns when migrating an existing SQLite database
 */
function ensureColumn(tableName, columnName, columnDef) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all();
  const exists = cols.some(c => c.name === columnName);
  if (!exists) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef};`);
  }
}

/**
 * Initialize all database tables and migrate existing tables cleanly
 */
export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'client',
      status TEXT NOT NULL DEFAULT 'Active',
      phone TEXT,
      must_change_password INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS properties (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      status TEXT NOT NULL,
      property_type TEXT NOT NULL,
      location TEXT NOT NULL,
      address TEXT,
      bedrooms INTEGER DEFAULT 1,
      bathrooms REAL DEFAULT 1,
      area_sqft INTEGER DEFAULT 1000,
      year_built INTEGER,
      garage INTEGER DEFAULT 1,
      lot_size TEXT,
      featured INTEGER DEFAULT 0,
      approval_status TEXT NOT NULL DEFAULT 'Approved',
      agent_id TEXT,
      images_json TEXT NOT NULL,
      amenities_json TEXT,
      owner_name TEXT,
      owner_agency TEXT,
      owner_phone TEXT,
      owner_email TEXT,
      owner_avatar TEXT,
      created_by TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS agents (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      title TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      specialty TEXT,
      experience_years INTEGER DEFAULT 5,
      rating REAL DEFAULT 4.9,
      deals_closed INTEGER DEFAULT 0,
      avatar TEXT,
      bio TEXT,
      status TEXT NOT NULL DEFAULT 'Active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      property_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, property_id),
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      property_id TEXT,
      property_title TEXT NOT NULL,
      user_id TEXT,
      inquiry_type TEXT DEFAULT 'Buyer',
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      sender_phone TEXT,
      tour_date TEXT,
      tour_type TEXT DEFAULT 'In-Person Private Tour',
      message TEXT NOT NULL,
      status TEXT DEFAULT 'New',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS seller_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      seller_name TEXT NOT NULL,
      seller_email TEXT NOT NULL,
      seller_phone TEXT,
      property_title TEXT NOT NULL,
      property_type TEXT NOT NULL,
      location TEXT NOT NULL,
      address TEXT,
      expected_price REAL NOT NULL,
      bedrooms INTEGER DEFAULT 3,
      bathrooms REAL DEFAULT 3,
      area_sqft INTEGER DEFAULT 3000,
      description TEXT,
      image_url TEXT,
      status TEXT NOT NULL DEFAULT 'Pending Review',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_type TEXT NOT NULL,
      property_id TEXT,
      property_title TEXT NOT NULL,
      client_name TEXT NOT NULL,
      client_email TEXT,
      agent_name TEXT,
      amount REAL NOT NULL,
      commission REAL DEFAULT 0,
      start_date TEXT,
      end_date TEXT,
      status TEXT NOT NULL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reviewer_name TEXT NOT NULL,
      reviewer_role TEXT,
      property_id TEXT,
      property_title TEXT,
      rating INTEGER NOT NULL DEFAULT 5,
      comment TEXT NOT NULL,
      avatar TEXT,
      status TEXT NOT NULL DEFAULT 'Published',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      expires_at DATETIME,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS property_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      property_id TEXT NOT NULL,
      property_title TEXT NOT NULL,
      user_id TEXT NOT NULL,
      client_name TEXT NOT NULL,
      client_email TEXT NOT NULL,
      client_phone TEXT DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      visit_date TEXT DEFAULT '',
      visit_time_slots TEXT DEFAULT '[]',
      admin_note TEXT DEFAULT '',
      reviewed_by TEXT DEFAULT '',
      reviewed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Safe schema migrations for existing realestate.db
  ensureColumn('users', 'status', "TEXT NOT NULL DEFAULT 'Active'");
  ensureColumn('users', 'must_change_password', 'INTEGER DEFAULT 0');
  ensureColumn('properties', 'approval_status', "TEXT NOT NULL DEFAULT 'Approved'");
  ensureColumn('properties', 'agent_id', 'TEXT');
  ensureColumn('properties', 'state', "TEXT DEFAULT ''");
  ensureColumn('properties', 'district', "TEXT DEFAULT ''");
  ensureColumn('properties', 'city', "TEXT DEFAULT ''");
  ensureColumn('properties', 'mandal', "TEXT DEFAULT ''");
  ensureColumn('properties', 'locality', "TEXT DEFAULT ''");
  ensureColumn('properties', 'street_area', "TEXT DEFAULT ''");
  ensureColumn('properties', 'pin_code', "TEXT DEFAULT ''");
  ensureColumn('properties', 'latitude', 'REAL');
  ensureColumn('properties', 'longitude', 'REAL');
  ensureColumn('properties', 'furnishing_status', "TEXT DEFAULT 'Semi-Furnished'");
  ensureColumn('properties', 'built_up_area', 'INTEGER DEFAULT 0');
  ensureColumn('properties', 'nearby_landmarks', "TEXT DEFAULT ''");
  ensureColumn('properties', 'gallery_json', 'TEXT');
  ensureColumn('inquiries', 'inquiry_type', "TEXT DEFAULT 'Buyer'");
  ensureColumn('inquiries', 'admin_response', "TEXT DEFAULT ''");
  ensureColumn('seller_inquiries', 'admin_response', "TEXT DEFAULT ''");

  // Ensure legacy inquiries tables allow NULL property_id for general Contact Us inquiries
  const inqCols = db.prepare('PRAGMA table_info(inquiries)').all();
  const propIdCol = inqCols.find(c => c.name === 'property_id');
  if (propIdCol && propIdCol.notnull === 1) {
    db.exec('PRAGMA foreign_keys = OFF;');
    db.exec(`
      BEGIN TRANSACTION;
      CREATE TABLE inquiries_migrated (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        property_id TEXT,
        property_title TEXT NOT NULL,
        user_id TEXT,
        inquiry_type TEXT DEFAULT 'Buyer',
        sender_name TEXT NOT NULL,
        sender_email TEXT NOT NULL,
        sender_phone TEXT,
        tour_date TEXT,
        tour_type TEXT DEFAULT 'In-Person Private Tour',
        message TEXT NOT NULL,
        status TEXT DEFAULT 'New',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE SET NULL
      );
      INSERT INTO inquiries_migrated (id, property_id, property_title, user_id, inquiry_type, sender_name, sender_email, sender_phone, tour_date, tour_type, message, status, created_at)
      SELECT id, property_id, property_title, user_id, inquiry_type, sender_name, sender_email, sender_phone, tour_date, tour_type, message, status, created_at FROM inquiries;
      DROP TABLE inquiries;
      ALTER TABLE inquiries_migrated RENAME TO inquiries;
      COMMIT;
    `);
    db.exec('PRAGMA foreign_keys = ON;');
  }

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_properties_status ON properties(status);
    CREATE INDEX IF NOT EXISTS idx_properties_type ON properties(property_type);
    CREATE INDEX IF NOT EXISTS idx_properties_location ON properties(location);
    CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(price);
    CREATE INDEX IF NOT EXISTS idx_properties_approval ON properties(approval_status);
    CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
    CREATE INDEX IF NOT EXISTS idx_inquiries_property ON inquiries(property_id);
  `);

  seedInitialDataIfEmpty();
}

/**
 * Seed initial Super Admin, Demo Users, Agents, Properties, Transactions, Reviews, and Settings
 */
function seedInitialDataIfEmpty() {
  // 1. Ensure Super Admin account (Harshavardhan Reddy) exists without exposing plaintext password
  const superAdmin = db.prepare("SELECT id FROM users WHERE LOWER(name) = LOWER(?) OR email = ?")
    .get('Harshavardhan Reddy', 'admin@arunodaya.com');

  if (!superAdmin) {
    console.log('[DB] Seeding Super Admin account (Harshavardhan Reddy)...');
    const initialSalt = '33e3993a1227c25975f49fecfbe34d06';
    const initialHash = '6ebd72f572251a87075e7d19021b594813cf784fd155053442918a1d9cc456b15f7938a1d51365efd2254f42570f67409d10f1708bf078413c7f4624f1f91b4f';

    db.prepare(`
      INSERT OR REPLACE INTO users (id, name, email, password_hash, salt, role, status, phone, must_change_password)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'usr-super-admin',
      'Harshavardhan Reddy',
      'admin@arunodaya.com',
      initialHash,
      initialSalt,
      'Super Admin',
      'Active',
      '9347440409',
      0
    );
  }

  // Ensure additional Admin account (Vijaykumar Reddy) exists without exposing plaintext password or creating duplicates
  const vijayAdmin = db.prepare("SELECT id FROM users WHERE LOWER(email) = LOWER(?)").get('vijay@gmail.com');
  if (!vijayAdmin) {
    console.log('[DB] Seeding additional Admin account (Vijaykumar Reddy)...');
    const vijaySalt = '540f8d29b5cb7a40f523397e07491eb1';
    const vijayHash = 'f5593015b7f443bc08d0b5c5183c4988cefd3ed5f6c55e346797e7b70733c6280927219b5fb761eefa1f2a6c836e5ac64f60cd4491133905ab852e0e7467be80';

    db.prepare(`
      INSERT OR IGNORE INTO users (id, name, email, password_hash, salt, role, status, phone, must_change_password)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'usr-admin-vijay',
      'Vijaykumar Reddy',
      'vijay@gmail.com',
      vijayHash,
      vijaySalt,
      'Admin',
      'Active',
      '9347440409',
      0
    );
  }

  // Ensure standard client user accounts exist for portal demonstration
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount < 2) {
    const clientSalt = 'e4d7a8b1c2f30985';
    const clientHash = hashPassword('Client@2026', clientSalt).hash;
    db.prepare(`
      INSERT OR IGNORE INTO users (id, name, email, password_hash, salt, role, status, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run('usr-client', 'Pranav Kulkarni', 'client@arunodaya.com', clientHash, clientSalt, 'client', 'Active', '9347440409');

    db.prepare(`
      INSERT OR IGNORE INTO users (id, name, email, password_hash, salt, role, status, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run('usr-client-2', 'Ananya Deshmukh', 'ananya.d@arunodaya.com', clientHash, clientSalt, 'client', 'Active', '9347440409');
  }

  const migratedV12 = db.prepare("SELECT value FROM site_settings WHERE key = 'south_india_catalog_v12'").get();
  const needsCatalogV4 = !migratedV12 || migratedV12.value !== 'true';
  const needsCatalogV3 = needsCatalogV4;
  const needsSouthIndiaUpgrade = needsCatalogV4;

  // 2. Seed or upgrade sample South Indian Advisors
  const seedAgents = [
    {
      id: 'agt-1',
      name: 'Harshavardhan Reddy',
      title: 'Managing Director & Principal Advisor',
      email: 'info@arunodayarealestate.in',
      phone: '9347440409',
      specialty: 'Residential Sales, Luxury Villas & Plots Across South India',
      experience_years: 10,
      rating: 4.95,
      deals_closed: 42,
      avatar: '/assets/properties/property-001/exterior.jpg',
      bio: 'Head Office advisory desk at Brundavana Colony, Kaguvada, Pathapatnam Mandal, Srikakulam District serving AP, Telangana, Bengaluru, and Chennai.',
      status: 'Active'
    },
    {
      id: 'agt-2',
      name: 'Coastal Andhra Desk',
      title: 'Vijayawada, Visakhapatnam & Srikakulam Desk',
      email: 'info@arunodayarealestate.in',
      phone: '9347440409',
      specialty: 'Apartments, Plots & Coastal Residences',
      experience_years: 8,
      rating: 4.9,
      deals_closed: 31,
      avatar: '/assets/properties/property-005/exterior.jpg',
      bio: 'Dedicated regional property support for Srikakulam District, Visakhapatnam, Vijayawada, Guntur, Kakinada, and Rajahmundry.',
      status: 'Active'
    },
    {
      id: 'agt-3',
      name: 'Telangana & Rayalaseema Desk',
      title: 'Hyderabad, Warangal & Tirupati Advisory',
      email: 'info@arunodayarealestate.in',
      phone: '9347440409',
      specialty: 'Apartments, Independent Homes, Land & Rentals',
      experience_years: 8,
      rating: 4.88,
      deals_closed: 28,
      avatar: '/assets/properties/hyderabad/Jubilee%20Hills%20Sandstone%204%20BHK%20Villa.png',
      bio: 'Property coordination across Hyderabad, Warangal, Karimnagar, Siddipet, Tirupati, Kurnool, Nellore, and Anantapur.',
      status: 'Active'
    },
    {
      id: 'agt-4',
      name: 'Metro & Commercial Desk',
      title: 'Bengaluru & Chennai Commercial & Villas Desk',
      email: 'info@arunodayarealestate.in',
      phone: '9347440409',
      specialty: 'Commercial Buildings, Hotels & Metro Villas',
      experience_years: 9,
      rating: 4.9,
      deals_closed: 24,
      avatar: '/assets/properties/bengaluru/Sadashivanagar%20Canopy%20Corner%20Villa.png',
      bio: 'Coordinating metro residential and commercial opportunities in Bengaluru and Chennai.',
      status: 'Active'
    }
  ];

  const agentCount = db.prepare('SELECT COUNT(*) as count FROM agents').get().count;
  if (agentCount === 0 || needsSouthIndiaUpgrade) {
    const upsertAgent = db.prepare(`
      INSERT OR REPLACE INTO agents (id, name, title, email, phone, specialty, experience_years, rating, deals_closed, avatar, bio, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of seedAgents) {
      upsertAgent.run(a.id, a.name, a.title, a.email, a.phone, a.specialty, a.experience_years, a.rating, a.deals_closed, a.avatar, a.bio, a.status);
    }
  }

  // Clean up any stray legacy Visakhapatnam v1/v2 IDs
  db.prepare("DELETE FROM properties WHERE created_by IS NULL AND id LIKE 'prop-vzg-%'").run();

  // 3. Seed 84+ Unique South Indian Properties across 21 Destinations with local images
  const propCount = db.prepare('SELECT COUNT(*) as count FROM properties').get().count;
  if (propCount === 0 || needsCatalogV3) {
    console.log('[DB] Populating 84 South Indian Properties across 21 destinations with local images...');
    // Remove previous generated v1/v2 demo rows while preserving custom user/admin-created listings
    db.prepare(`
      DELETE FROM properties
      WHERE created_by IS NULL
        AND (id LIKE 'prop-skl-%' OR id LIKE 'prop-vja-%' OR id LIKE 'prop-vtz-%' OR id LIKE 'prop-vzg-%' OR id LIKE 'prop-gnt-%'
          OR id LIKE 'prop-tpt-%' OR id LIKE 'prop-nlr-%' OR id LIKE 'prop-knl-%' OR id LIKE 'prop-rjy-%'
          OR id LIKE 'prop-kkd-%' OR id LIKE 'prop-amv-%' OR id LIKE 'prop-atp-%' OR id LIKE 'prop-hyd-%'
          OR id LIKE 'prop-wgl-%' OR id LIKE 'prop-krm-%' OR id LIKE 'prop-nzb-%' OR id LIKE 'prop-khm-%'
          OR id LIKE 'prop-nlg-%' OR id LIKE 'prop-mbn-%' OR id LIKE 'prop-sdp-%' OR id LIKE 'prop-blr-%'
          OR id LIKE 'prop-chn-%' OR id IN ('prop-1','prop-2','prop-3','prop-4','prop-5','prop-6','prop-7'))
    `).run();

    const sampleProps = generateSouthIndiaCatalog();
    const upsertPropStmt = db.prepare(`
      INSERT OR REPLACE INTO properties (
        id, title, description, price, status, property_type, location, address,
        state, district, city, mandal, locality, street_area, pin_code, latitude, longitude,
        furnishing_status, built_up_area, nearby_landmarks,
        bedrooms, bathrooms, area_sqft, year_built, garage, lot_size, featured, approval_status, agent_id,
        images_json, gallery_json, amenities_json, owner_name, owner_agency, owner_phone, owner_email, owner_avatar
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of sampleProps) {
      upsertPropStmt.run(
        p.id, p.title, p.description, p.price, p.status, p.property_type, p.location, p.address,
        p.state, p.district, p.city, p.mandal, p.locality, p.street_area, p.pin_code, p.latitude, p.longitude,
        p.furnishing_status, p.built_up_area, p.nearby_landmarks,
        p.bedrooms, p.bathrooms, p.area_sqft, p.year_built, p.garage, p.lot_size, p.featured, p.approval_status, p.agent_id,
        JSON.stringify(p.images), JSON.stringify(p.gallery), JSON.stringify(p.amenities),
        p.owner_name, p.owner_agency, p.owner_phone, p.owner_email, '/assets/properties/Main%20photo.png'
      );
    }

    if (needsCatalogV3) {
      // Remove legacy orphan favorites seeded automatically before per-user isolation
      db.prepare("DELETE FROM favorites WHERE user_id = 'usr-client' AND NOT EXISTS (SELECT 1 FROM users WHERE id = 'usr-client')").run();
    }
  }

  // 4. Seed Buyer Inquiries if empty or upgrading legacy seed
  const inqCount = db.prepare('SELECT COUNT(*) as count FROM inquiries').get().count;
  if (inqCount === 0 || needsSouthIndiaUpgrade) {
    if (needsSouthIndiaUpgrade) {
      db.prepare("DELETE FROM inquiries WHERE sender_email IN ('hastings@investments.co.uk', 'vikram.rao@capitalgroup.in')").run();
    }
    const postUpgradeInqCount = db.prepare('SELECT COUNT(*) as count FROM inquiries').get().count;
    if (postUpgradeInqCount === 0) {
      db.prepare(`
        INSERT INTO inquiries (property_id, property_title, user_id, inquiry_type, sender_name, sender_email, sender_phone, tour_date, tour_type, message, status, admin_response)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        'prop-hyderabad-1', 'Jubilee Hills Sandstone 4 BHK Villa', 'usr-client', 'Buyer',
        'Pranav Kulkarni', 'client@arunodaya.com', '9347440409',
        '2026-12-08', 'In-Person Private Tour',
        'Requesting a weekend family walkthrough and copy of layout plan.', 'New', ''
      );
      db.prepare(`
        INSERT INTO inquiries (property_id, property_title, user_id, inquiry_type, sender_name, sender_email, sender_phone, tour_date, tour_type, message, status, admin_response)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        'prop-visakhapatnam-1', 'Rushikonda Sea-Breeze Sky Penthouse', null, 'Buyer',
        'Vikramaditya Rao', 'vikram.rao@sample-client.in', '9347440409',
        '2026-12-12', 'Virtual Live Video Walkthrough',
        'Interested in sea-facing penthouse floor availability and registration timeline in Visakhapatnam.', 'Contacted',
        'Shared overview details and scheduled walkthrough for 12 Dec.'
      );
    }
  }

  // 5. Seed Seller Inquiries
  const sellerCount = db.prepare('SELECT COUNT(*) as count FROM seller_inquiries').get().count;
  if (sellerCount === 0 || needsSouthIndiaUpgrade) {
    if (needsSouthIndiaUpgrade) {
      db.prepare("DELETE FROM seller_inquiries WHERE seller_email IN ('meera.k@heritageholdings.in', 'j.mercer@pacifictrust.com')").run();
    }
    const postSellerCount = db.prepare('SELECT COUNT(*) as count FROM seller_inquiries').get().count;
    if (postSellerCount === 0) {
      db.prepare(`
        INSERT INTO seller_inquiries (seller_name, seller_email, seller_phone, property_title, property_type, location, address, expected_price, bedrooms, bathrooms, area_sqft, description, image_url, status, admin_response)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        'Meera Krishnan', 'meera.k@sample-owner.in', '+91 98400 77812',
        'Banjara Crest Limestone Residence (Sample)', 'Luxury Villa', 'Hyderabad, Telangana', 'Road No. 12, Banjara Hills, Hyderabad',
        41000000, 5, 5, 6500,
        'Custom architectural residence featuring double-height atrium and landscaped courtyard.',
        '/assets/properties/hyderabad/Jubilee%20Hills%20Sandstone%204%20BHK%20Villa.png',
        'Pending Review', ''
      );
      db.prepare(`
        INSERT INTO seller_inquiries (seller_name, seller_email, seller_phone, property_title, property_type, location, address, expected_price, bedrooms, bathrooms, area_sqft, description, image_url, status, admin_response)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        'Venkateswara Rao M.', 'v.rao@sample-owner.in', '9347440409',
        'Mogalrajpuram Commercial Corner Building (Sample)', 'Commercial Property', 'Vijayawada, Andhra Pradesh', 'MG Road Side Lane, Vijayawada',
        29000000, 1, 4, 4800,
        'G+3 commercial building near Vijayawada business corridor.',
        '/assets/properties/property-005/exterior.jpg',
        'Valuation Sent', 'Shared preliminary INR valuation band with owner.'
      );
    }
  }

  // 6. Seed Sales & Rental Transactions in INR
  const txCount = db.prepare('SELECT COUNT(*) as count FROM transactions').get().count;
  if (txCount === 0 || needsSouthIndiaUpgrade) {
    if (needsSouthIndiaUpgrade) {
      db.prepare("DELETE FROM transactions WHERE client_email IN ('a.mehta@bostonmed.org', 'hastings@investments.co.uk', 'camille@atelierdupont.fr')").run();
    }
    const postTxCount = db.prepare('SELECT COUNT(*) as count FROM transactions').get().count;
    if (postTxCount === 0) {
      const txStmt = db.prepare(`
        INSERT INTO transactions (transaction_type, property_id, property_title, client_name, client_email, agent_name, amount, commission, start_date, end_date, status, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      txStmt.run('Sale', 'prop-vijayawada-1', 'Benz Circle 4 BHK Courtyard Villa', 'Dr. Aravind Mehta', 'aravind.m@sample.in', 'Harshavardhan Reddy', 16500000, 330000, '2026-11-18', null, 'Closed', 'Sample completed sale transaction in INR.');
      txStmt.run('Sale', 'prop-hyderabad-1', 'Jubilee Hills Sandstone 4 BHK Villa', 'Pranav Kulkarni', 'client@arunodaya.com', 'Harshavardhan Reddy', 34500000, 690000, '2026-11-28', null, 'In Escrow', 'Sample escrow booking awaiting registration.');
      txStmt.run('Rent', 'prop-hyderabad-4', 'Madhapur HITEC 2 BHK Rental Flat', 'Deepika Sundaram', 'deepika.s@sample.in', 'Harshavardhan Reddy', 24000, 24000, '2026-10-01', '2027-09-30', 'Active', '12-month residential lease in INR.');
    }
  }

  // 7. Clean up old demo phones/addresses & seed updated official Company Information
  if (needsCatalogV3) {
    db.prepare("UPDATE users SET phone = '9347440409' WHERE id = 'usr-super-admin'").run();
    db.prepare("DELETE FROM inquiries WHERE sender_phone LIKE '%98480%' OR sender_phone LIKE '%98201%'").run();
    db.prepare("DELETE FROM seller_inquiries WHERE seller_phone LIKE '%98400%' OR seller_phone LIKE '%98481%'").run();
    db.prepare("UPDATE seller_inquiries SET image_url = '/assets/properties/hyderabad/Jubilee%20Hills%20Sandstone%204%20BHK%20Villa.png' WHERE image_url = '/assets/properties/hyderabad/property-1.jpg'").run();
    db.prepare("UPDATE seller_inquiries SET image_url = '/assets/properties/property-005/exterior.jpg' WHERE image_url = '/assets/properties/vijayawada/property-4.jpg'").run();
    db.prepare("DELETE FROM reviews WHERE reviewer_name IN ('Alexander & Sophia Wright', 'Lord Julian Hastings', 'Camille Dupont', 'Raghavendra & Padma Prasad', 'Srinivasulu Naidu', 'Dr. Kavitha Subramanian')").run();
    db.prepare("DELETE FROM reviews WHERE avatar LIKE '%/property-1.jpg'").run();
  }

  const revCountV3 = db.prepare('SELECT COUNT(*) as count FROM reviews').get().count;
  if (revCountV3 === 0) {
    const revStmt = db.prepare(`
      INSERT INTO reviews (reviewer_name, reviewer_role, property_id, property_title, rating, comment, avatar, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    revStmt.run(
      'Raghavendra Prasad', 'Sample Client Review • Hyderabad', 'prop-hyderabad-1', 'Jubilee Hills Sandstone 4 BHK Villa', 5,
      'Clear property presentation in Indian Rupees and direct consultation via 9347440409.',
      '/assets/properties/hyderabad/Jubilee%20Hills%20Sandstone%204%20BHK%20Villa.png', 'Published'
    );
    revStmt.run(
      'Srinivasulu Naidu', 'Sample Client Review • Vijayawada', 'prop-vijayawada-1', 'Benz Circle 4 BHK Courtyard Villa', 5,
      'Helpful regional filtering across Srikakulam, Vijayawada, Guntur, and Tirupati listings.',
      '/assets/properties/property-005/exterior.jpg', 'Published'
    );
    revStmt.run(
      'Dr. Kavitha Subramanian', 'Sample Client Review • Visakhapatnam', 'prop-visakhapatnam-1', 'Rushikonda Sea-Breeze Sky Penthouse', 5,
      'Easy property comparison across apartments, villas, plots, and rental options.',
      '/assets/properties/visakhapatnam/Rushikonda%20Sea-Breeze%20Sky%20Penthouse.png', 'Published'
    );
  }

  // 8. Seed Website Settings & mark South India V3 catalog complete
  const defaultSettings = [
    ['site_name', 'Arunodaya Luxury Real Estate'],
    ['tagline', 'South Indian Residential, Commercial, Plot & Rental Properties'],
    ['admin_display_name', 'Harshavardhan Reddy'],
    ['contact_email', 'info@arunodayarealestate.in'],
    ['contact_phone', '9347440409'],
    ['office_address', 'Brundavana Colony, Kaguvada, Pathapatnam Mandal, Srikakulam District, Andhra Pradesh, India'],
    ['featured_limit', '12'],
    ['allow_public_reviews', 'true'],
    ['maintenance_mode', 'false'],
    ['south_india_upgrade_v1', 'true'],
    ['south_india_catalog_v2', 'true'],
    ['south_india_catalog_v3', 'true'],
    ['south_india_catalog_v4', 'true'],
    ['south_india_catalog_v5', 'true'],
    ['south_india_catalog_v6', 'true'],
    ['south_india_catalog_v7', 'true'],
    ['south_india_catalog_v8', 'true'],
    ['south_india_catalog_v9', 'true'],
    ['south_india_catalog_v10', 'true'],
    ['south_india_catalog_v11', 'true'],
    ['south_india_catalog_v12', 'true']
  ];
  const upsertSet = db.prepare(`
    INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(key) DO UPDATE SET value = CASE WHEN key IN ('south_india_catalog_v12', 'south_india_catalog_v11', 'south_india_catalog_v10', 'south_india_catalog_v9', 'south_india_catalog_v8', 'south_india_catalog_v7', 'south_india_catalog_v6', 'south_india_catalog_v5', 'south_india_catalog_v4', 'south_india_catalog_v3', 'south_india_catalog_v2', 'south_india_upgrade_v1', 'office_address', 'contact_phone', 'contact_email', 'tagline', 'featured_limit') THEN excluded.value ELSE site_settings.value END, updated_at = CURRENT_TIMESTAMP
  `);
  for (const [k, v] of defaultSettings) {
    if (needsCatalogV3 || !db.prepare('SELECT 1 FROM site_settings WHERE key = ?').get(k)) {
      upsertSet.run(k, v);
    }
  }

  try {
    db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
  } catch {}
}
