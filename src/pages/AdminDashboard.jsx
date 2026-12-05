import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  Briefcase,
  MessageSquare,
  Tag,
  KeyRound,
  BadgeDollarSign,
  BarChart3,
  Star,
  Settings,
  LogOut,
  Plus,
  Search,
  Trash2,
  Edit3,
  Eye,
  Check,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  Lock,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  TrendingUp,
  ExternalLink,
  ClipboardCheck,
  Send,
  Calendar,
  Clock
} from 'lucide-react';
import { useProperties } from '../context/PropertyContext';
import { useAuth } from '../context/AuthContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';
import { formatINR, formatINRCompact } from '../utils/currency';
import {
  SOUTH_INDIAN_LOCATIONS,
  PROPERTY_CATEGORIES,
  PRIMARY_CONTACT_PHONE,
  PRIMARY_CONTACT_EMAIL,
  FALLBACK_PROPERTY_IMAGE
} from '../data/mockProperties';

// Complete 13-Item Admin Sidebar Specification
const ADMIN_SECTIONS = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'properties', label: 'Manage Properties', icon: Building2 },
  { id: 'propertyRequests', label: 'Property Requests', icon: Calendar },
  { id: 'buyerInquiries', label: 'Buyer Inquiries', icon: MessageSquare },
  { id: 'sellerInquiries', label: 'Seller Inquiries', icon: Tag },
  { id: 'users', label: 'Manage Users', icon: Users },
  { id: 'agents', label: 'Manage Agents', icon: Briefcase },
  { id: 'approvals', label: 'Property Approvals', icon: ClipboardCheck },
  { id: 'sales', label: 'Sales Management', icon: BadgeDollarSign },
  { id: 'rentals', label: 'Rental Management', icon: KeyRound },
  { id: 'reviews', label: 'Reviews & Feedback', icon: Star },
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings }
];

export const AdminDashboard = () => {
  const {
    adminProperties,
    fetchAllPropertiesAdmin,
    addProperty,
    updateProperty,
    updateApprovalStatus,
    deleteProperty
  } = useProperties();
  const { currentUser, token, changePassword, logout } = useAuth();
  const { settings, updateSettings } = useSiteSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSection = searchParams.get('section') || 'overview';
  const [activeSection, setActiveSection] = useState(
    ADMIN_SECTIONS.some(s => s.id === initialSection) ? initialSection : 'overview'
  );

  useEffect(() => {
    const sec = searchParams.get('section');
    if (sec && ADMIN_SECTIONS.some(s => s.id === sec)) {
      setActiveSection(sec);
    }
  }, [searchParams]);

  // Live SQLite states
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [agentsList, setAgentsList] = useState([]);
  const [buyerInquiries, setBuyerInquiries] = useState([]);
  const [sellerInquiries, setSellerInquiries] = useState([]);
  const [propertyRequests, setPropertyRequests] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [reviewsList, setReviewsList] = useState([]);

  // Filters
  const [propSearch, setPropSearch] = useState('');
  const [propStatusFilter, setPropStatusFilter] = useState('All');
  const [propApprovalFilter, setPropApprovalFilter] = useState('All');
  const [approvalTabFilter, setApprovalTabFilter] = useState('Pending');
  const [propReqFilter, setPropReqFilter] = useState('All');

  // Modals
  const [propModalOpen, setPropModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ name: '', email: '', password: '', role: 'client', phone: '' });

  const [agentModalOpen, setAgentModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState(null);
  const [agentForm, setAgentForm] = useState({
    name: '', title: 'Property Advisor (Sample)', email: '', phone: '',
    specialty: 'Luxury Villas', experience_years: 5, deals_closed: 0, rating: 4.85, bio: '', avatar: '', status: 'Active'
  });

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txTypeMode, setTxTypeMode] = useState('Sale');
  const [txForm, setTxForm] = useState({
    propertyId: '', propertyTitle: '', clientName: '', clientEmail: '',
    agentName: 'Karthikeya Varma', amount: '', commission: '', startDate: '', endDate: '', status: 'In Escrow', notes: ''
  });

  // Inquiry Response Modal
  const [replyModal, setReplyModal] = useState(null); // { kind: 'buyer'|'seller', row }
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState('');

  // Property Request Approve / Reject Modals
  const DEFAULT_VISIT_SLOTS = [
    '10:00 AM - 11:00 AM',
    '11:30 AM - 12:30 PM',
    '02:30 PM - 03:30 PM',
    '04:30 PM - 05:30 PM'
  ];
  const [approveReqTarget, setApproveReqTarget] = useState(null);
  const [visitDateInput, setVisitDateInput] = useState('');
  const [selectedVisitSlots, setSelectedVisitSlots] = useState(['10:00 AM - 11:00 AM', '04:30 PM - 05:30 PM']);
  const [customVisitSlots, setCustomVisitSlots] = useState('');
  const [approveAdminNote, setApproveAdminNote] = useState('');
  const [rejectReqTarget, setRejectReqTarget] = useState(null);
  const [rejectAdminNote, setRejectAdminNote] = useState('');

  // Settings & Password
  const [settingsForm, setSettingsForm] = useState({ ...settings });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const [uploadingImage, setUploadingImage] = useState(false);

  const emptyPropForm = {
    title: '', description: '', price: '', status: 'For Sale', propertyType: '4 BHK Luxury Villa',
    state: 'Andhra Pradesh', district: 'Srikakulam', city: 'Korasavada', mandal: 'Pathapatnam Mandal',
    locality: 'Korasavada', streetArea: '', pinCode: '', latitude: '', longitude: '',
    location: 'Korasavada, Pathapatnam, Andhra Pradesh', address: '',
    furnishingStatus: 'Semi-Furnished', builtUpArea: '2200', nearbyLandmarks: '',
    bedrooms: '3', bathrooms: '3', areaSqFt: '2200',
    yearBuilt: '2025', garage: '1', lotSize: '250 Sq. Yards', imageUrl: '',
    amenities: 'Covered Parking, 24/7 Water Supply, Power Backup',
    ownerName: 'Harshavardhan Reddy (Advisory Desk)', ownerAgency: 'Arunodaya Luxury Real Estate',
    ownerPhone: PRIMARY_CONTACT_PHONE, ownerEmail: PRIMARY_CONTACT_EMAIL,
    featured: false, approvalStatus: 'Approved'
  };
  const [propForm, setPropForm] = useState(emptyPropForm);

  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4.5 * 1024 * 1024) {
      showToast('Please select an image smaller than 4.5 MB.', 'error');
      return;
    }
    setUploadingImage(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/upload-image', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ filename: file.name, dataUrl })
      });
      if (res.ok) {
        const out = await res.json();
        setPropForm(prev => ({ ...prev, imageUrl: out.url }));
        showToast('Image uploaded and attached cleanly.', 'success');
      } else {
        setPropForm(prev => ({ ...prev, imageUrl: dataUrl }));
        showToast('Image attached locally for this listing.', 'info');
      }
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  useEffect(() => {
    setSettingsForm({ ...settings });
  }, [settings]);

  const authHeaders = useCallback(() => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }), [token]);

  const loadAllAdminData = useCallback(async () => {
    if (!token) return;
    fetchAllPropertiesAdmin();

    const safeJson = async (url) => {
      try {
        const r = await fetch(url, { headers: authHeaders() });
        return r.ok ? await r.json() : null;
      } catch {
        return null;
      }
    };

    const [st, us, ag, bi, si, pr, tx, rv] = await Promise.all([
      safeJson('/api/admin/stats'),
      safeJson('/api/admin/users'),
      safeJson('/api/agents?includeAll=true'),
      safeJson('/api/inquiries'),
      safeJson('/api/seller-inquiries'),
      safeJson('/api/property-requests'),
      safeJson('/api/admin/transactions'),
      safeJson('/api/reviews?includeAll=true')
    ]);

    if (st) setStats(st);
    if (Array.isArray(us)) setUsersList(us);
    if (Array.isArray(ag)) setAgentsList(ag);
    if (Array.isArray(bi)) setBuyerInquiries(bi);
    if (Array.isArray(si)) setSellerInquiries(si);
    if (Array.isArray(pr)) setPropertyRequests(pr);
    if (Array.isArray(tx)) setTransactions(tx);
    if (Array.isArray(rv)) setReviewsList(rv);
  }, [token, authHeaders, fetchAllPropertiesAdmin]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of Admin Console.', 'info');
    navigate('/');
  };

  const selectSection = (secId) => {
    setActiveSection(secId);
    setSearchParams(secId === 'overview' ? {} : { section: secId });
  };

  const filteredProperties = useMemo(() => {
    return adminProperties.filter(p => {
      if (propSearch.trim()) {
        const q = propSearch.toLowerCase();
        if (!p.title.toLowerCase().includes(q) && !(p.location || '').toLowerCase().includes(q) && !p.id.toLowerCase().includes(q)) {
          return false;
        }
      }
      if (propStatusFilter !== 'All' && p.status !== propStatusFilter) return false;
      if (propApprovalFilter !== 'All' && (p.approvalStatus || 'Approved') !== propApprovalFilter) return false;
      return true;
    });
  }, [adminProperties, propSearch, propStatusFilter, propApprovalFilter]);

  // Property Handlers
  const openAddProperty = () => {
    setEditingProperty(null);
    setPropForm(emptyPropForm);
    setPropModalOpen(true);
  };

  const openEditProperty = (prop) => {
    setEditingProperty(prop);
    setPropForm({
      title: prop.title || '',
      description: prop.description || '',
      price: prop.price || '',
      status: prop.status || 'For Sale',
      propertyType: prop.propertyType || '4 BHK Luxury Villa',
      state: prop.state || 'Andhra Pradesh',
      district: prop.district || '',
      city: prop.city || '',
      mandal: prop.mandal || '',
      locality: prop.locality || '',
      streetArea: prop.streetArea || '',
      pinCode: prop.pinCode || '',
      latitude: prop.latitude ?? '',
      longitude: prop.longitude ?? '',
      location: prop.location || '',
      address: prop.address || '',
      furnishingStatus: prop.furnishingStatus || 'Semi-Furnished',
      builtUpArea: prop.builtUpArea ?? prop.areaSqFt ?? '',
      nearbyLandmarks: prop.nearbyLandmarks || '',
      bedrooms: prop.bedrooms ?? '0',
      bathrooms: prop.bathrooms ?? '0',
      areaSqFt: prop.areaSqFt || '2000',
      yearBuilt: prop.yearBuilt || '2025',
      garage: prop.garage || '1',
      lotSize: prop.lotSize || '250 Sq. Yards',
      imageUrl: prop.images?.[0] || '',
      amenities: Array.isArray(prop.amenities) ? prop.amenities.join(', ') : '',
      ownerName: prop.owner?.name || 'Harshavardhan Reddy (Advisory Desk)',
      ownerAgency: prop.owner?.agency || 'Arunodaya Luxury Real Estate',
      ownerPhone: prop.owner?.phone || PRIMARY_CONTACT_PHONE,
      ownerEmail: prop.owner?.email || PRIMARY_CONTACT_EMAIL,
      featured: Boolean(prop.featured),
      approvalStatus: prop.approvalStatus || 'Approved'
    });
    setPropModalOpen(true);
  };

  const handleSaveProperty = async (e) => {
    e.preventDefault();
    if (!propForm.state.trim() || !propForm.district.trim() || !propForm.city.trim() || !propForm.locality.trim()) {
      showToast('State, District, City, and Village / Locality are required.', 'error');
      return;
    }

    const amenitiesArray = propForm.amenities.split(',').map(s => s.trim()).filter(Boolean);
    const imagesList = propForm.imageUrl.trim()
      ? [propForm.imageUrl.trim()]
      : (editingProperty?.images || []);

    const fullLocation = [propForm.locality.trim(), propForm.city.trim(), propForm.state.trim()].filter(Boolean).join(', ');
    const fullAddress = propForm.address.trim() || [
      propForm.streetArea.trim(),
      propForm.locality.trim(),
      propForm.mandal.trim(),
      `${propForm.district.trim()} District`,
      propForm.state.trim(),
      propForm.pinCode.trim()
    ].filter(Boolean).join(', ');

    const isPlotOrLand = propForm.propertyType === 'Residential Plot' || propForm.propertyType === 'Agricultural Land';

    const payload = {
      title: propForm.title.trim(),
      description: propForm.description.trim(),
      price: Number(propForm.price),
      status: propForm.status,
      propertyType: propForm.propertyType,
      state: propForm.state.trim(),
      district: propForm.district.trim(),
      city: propForm.city.trim(),
      mandal: propForm.mandal.trim(),
      locality: propForm.locality.trim(),
      streetArea: propForm.streetArea.trim(),
      pinCode: propForm.pinCode.trim(),
      latitude: propForm.latitude === '' ? null : Number(propForm.latitude),
      longitude: propForm.longitude === '' ? null : Number(propForm.longitude),
      location: fullLocation,
      address: fullAddress,
      furnishingStatus: propForm.furnishingStatus,
      builtUpArea: isPlotOrLand ? 0 : (Number(propForm.builtUpArea || propForm.areaSqFt) || 1500),
      nearbyLandmarks: propForm.nearbyLandmarks.trim(),
      bedrooms: isPlotOrLand ? 0 : (Number(propForm.bedrooms) || 0),
      bathrooms: isPlotOrLand ? 0 : (Number(propForm.bathrooms) || 0),
      areaSqFt: Number(propForm.areaSqFt || propForm.builtUpArea) || 1800,
      yearBuilt: Number(propForm.yearBuilt) || 2025,
      garage: Number(propForm.garage) || 0,
      lotSize: propForm.lotSize.trim() || '250 Sq. Yards',
      featured: propForm.featured,
      approvalStatus: propForm.approvalStatus,
      images: imagesList,
      amenities: amenitiesArray,
      owner: {
        name: propForm.ownerName.trim(),
        agency: propForm.ownerAgency.trim(),
        phone: propForm.ownerPhone.trim(),
        email: propForm.ownerEmail.trim()
      }
    };

    try {
      if (editingProperty) {
        await updateProperty(editingProperty.id, payload);
        showToast(`"${payload.title}" updated in database.`, 'success');
      } else {
        await addProperty(payload);
        showToast(`"${payload.title}" saved to database.`, 'success');
      }
      setPropModalOpen(false);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleApprovalChange = async (id, status) => {
    try {
      await updateApprovalStatus(id, status);
      showToast(`Listing approval updated to ${status}.`, status === 'Approved' ? 'success' : 'info');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmDeleteProperty = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProperty(deleteTarget.id);
      showToast(`Property "${deleteTarget.title}" deleted.`, 'info');
      setDeleteTarget(null);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Users Handlers
  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST', headers: authHeaders(), body: JSON.stringify(newUserForm)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create user');
      showToast(`User "${data.name}" created.`, 'success');
      setUserModalOpen(false);
      setNewUserForm({ name: '', email: '', password: '', role: 'client', phone: '' });
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateUser = async (id, updates) => {
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH', headers: authHeaders(), body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      showToast('User account updated.', 'success');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user account permanently?')) return;
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE', headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      showToast('User deleted.', 'info');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Agents Handlers
  const openAddAgent = () => {
    setEditingAgent(null);
    setAgentForm({
      name: '', title: 'Property Advisor (Sample)', email: '', phone: '+91 ',
      specialty: 'Luxury Villas', experience_years: 5, deals_closed: 0, rating: 4.85, bio: '', avatar: '', status: 'Active'
    });
    setAgentModalOpen(true);
  };

  const openEditAgent = (ag) => {
    setEditingAgent(ag);
    setAgentForm({ ...ag });
    setAgentModalOpen(true);
  };

  const handleSaveAgent = async (e) => {
    e.preventDefault();
    try {
      const url = editingAgent ? `/api/agents/${editingAgent.id}` : '/api/agents';
      const method = editingAgent ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(agentForm) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save advisor');
      showToast(`Advisor "${data.name}" saved.`, 'success');
      setAgentModalOpen(false);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteAgent = async (id) => {
    if (!window.confirm('Remove this advisor profile?')) return;
    try {
      const res = await fetch(`/api/agents/${id}`, { method: 'DELETE', headers: authHeaders() });
      if (!res.ok) throw new Error('Delete failed');
      showToast('Advisor removed.', 'info');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Inquiries Handlers (Status + Admin Response)
  const openReplyDialog = (kind, row) => {
    setReplyModal({ kind, row });
    setReplyText(row.admin_response || '');
    setReplyStatus(row.status);
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!replyModal) return;
    const isBuyer = replyModal.kind === 'buyer';
    const endpoint = isBuyer ? `/api/inquiries/${replyModal.row.id}` : `/api/seller-inquiries/${replyModal.row.id}`;
    try {
      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status: replyStatus, adminResponse: replyText })
      });
      if (!res.ok) throw new Error('Failed to save response');
      showToast('Admin response saved to database.', 'success');
      setReplyModal(null);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBuyerInquiryStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error('Failed to update');
      showToast(`Buyer inquiry marked as ${status}.`, 'success');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteBuyerInquiry = async (id) => {
    try {
      await fetch(`/api/inquiries/${id}`, { method: 'DELETE', headers: authHeaders() });
      showToast('Buyer inquiry deleted.', 'info');
      loadAllAdminData();
    } catch {}
  };

  const handleSellerAction = async (id, payload) => {
    try {
      const res = await fetch(`/api/seller-inquiries/${id}`, {
        method: 'PATCH', headers: authHeaders(), body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update');
      showToast(payload.action === 'approve_publish' ? 'Seller property approved & published!' : `Seller inquiry updated to ${payload.status}.`, 'success');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteSellerInquiry = async (id) => {
    try {
      await fetch(`/api/seller-inquiries/${id}`, { method: 'DELETE', headers: authHeaders() });
      showToast('Seller inquiry deleted.', 'info');
      loadAllAdminData();
    } catch {}
  };

  // Property Request Handlers
  const openApprovePropertyRequest = (reqRow) => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    setApproveReqTarget(reqRow);
    setVisitDateInput(reqRow.visit_date || tomorrow);
    setSelectedVisitSlots(
      Array.isArray(reqRow.visit_time_slots) && reqRow.visit_time_slots.length > 0
        ? reqRow.visit_time_slots
        : ['10:00 AM - 11:00 AM', '04:30 PM - 05:30 PM']
    );
    setCustomVisitSlots('');
    setApproveAdminNote(reqRow.admin_note || '');
  };

  const toggleVisitSlot = (slot) => {
    setSelectedVisitSlots(prev => (
      prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot]
    ));
  };

  const handleConfirmApproveRequest = async (e) => {
    e.preventDefault();
    if (!approveReqTarget) return;
    const extraSlots = customVisitSlots.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
    const combinedSlots = Array.from(new Set([...selectedVisitSlots, ...extraSlots]));
    if (!visitDateInput.trim() || combinedSlots.length === 0) {
      showToast('Please choose a visit date and at least one visiting time slot.', 'error');
      return;
    }
    try {
      const res = await fetch(`/api/property-requests/${approveReqTarget.id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({
          decision: 'Approved',
          visitDate: visitDateInput.trim(),
          visitTimeSlots: combinedSlots,
          adminNote: approveAdminNote.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to approve property request.');
      showToast('Property request approved and visiting schedule saved!', 'success');
      setApproveReqTarget(null);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmRejectRequest = async (e) => {
    e.preventDefault();
    if (!rejectReqTarget) return;
    try {
      const res = await fetch(`/api/property-requests/${rejectReqTarget.id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({
          decision: 'Rejected',
          adminNote: rejectAdminNote.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reject property request.');
      showToast('Property request rejected.', 'info');
      setRejectReqTarget(null);
      setRejectAdminNote('');
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeletePropertyRequest = async (id) => {
    try {
      await fetch(`/api/property-requests/${id}`, { method: 'DELETE', headers: authHeaders() });
      showToast('Property request deleted.', 'info');
      loadAllAdminData();
    } catch {}
  };

  // Transactions Handlers
  const openAddTransaction = (type) => {
    setTxTypeMode(type);
    const defaultProp = adminProperties.find(p => type === 'Rent' ? p.status === 'For Rent' : p.status === 'For Sale') || adminProperties[0];
    setTxForm({
      propertyId: defaultProp?.id || '',
      propertyTitle: defaultProp?.title || '',
      clientName: '',
      clientEmail: '',
      agentName: agentsList[0]?.name || 'Karthikeya Varma',
      amount: defaultProp?.price || '',
      commission: defaultProp ? Math.round(defaultProp.price * (type === 'Rent' ? 1 : 0.02)) : '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: type === 'Rent' ? '2027-12-01' : '',
      status: type === 'Rent' ? 'Active' : 'In Escrow',
      notes: ''
    });
    setTxModalOpen(true);
  };

  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/transactions', {
        method: 'POST', headers: authHeaders(), body: JSON.stringify({ ...txForm, transactionType: txTypeMode })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save transaction');
      showToast(`${txTypeMode} record added to database.`, 'success');
      setTxModalOpen(false);
      loadAllAdminData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateTransactionStatus = async (id, status) => {
    try {
      await fetch(`/api/admin/transactions/${id}`, {
        method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ status })
      });
      showToast(`Status updated to ${status}.`, 'success');
      loadAllAdminData();
    } catch {}
  };

  const handleDeleteTransaction = async (id) => {
    try {
      await fetch(`/api/admin/transactions/${id}`, { method: 'DELETE', headers: authHeaders() });
      showToast('Transaction deleted.', 'info');
      loadAllAdminData();
    } catch {}
  };

  // Reviews Handlers
  const handleUpdateReviewStatus = async (id, status) => {
    try {
      await fetch(`/api/reviews/${id}`, {
        method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ status })
      });
      showToast(`Review marked as ${status}.`, 'success');
      loadAllAdminData();
    } catch {}
  };

  const handleDeleteReview = async (id) => {
    try {
      await fetch(`/api/reviews/${id}`, { method: 'DELETE', headers: authHeaders() });
      showToast('Review deleted.', 'info');
      loadAllAdminData();
    } catch {}
  };

  // Settings & Password
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(settingsForm, token);
      showToast('Settings saved to SQLite database.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    const res = await changePassword(pwdForm.currentPassword, pwdForm.newPassword);
    if (res.success) {
      showToast('Super Admin password updated securely!', 'success');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      showToast(res.error, 'error');
    }
  };

  // CSV Export (INR)
  const handleExportCsv = () => {
    const headers = ['ID', 'Title', 'Category', 'Status', 'Approval', 'Location', 'Price_INR', 'Bedrooms', 'Bathrooms', 'AreaSqFt'];
    const rows = adminProperties.map(p => [
      p.id,
      `"${(p.title || '').replace(/"/g, '""')}"`,
      p.propertyType,
      p.status,
      p.approvalStatus || 'Approved',
      `"${(p.location || '').replace(/"/g, '""')}"`,
      p.price,
      p.bedrooms,
      p.bathrooms,
      p.areaSqFt
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arunodaya-inr-portfolio-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('INR Analytics CSV report exported!', 'success');
  };

  const salesTransactions = transactions.filter(t => t.transaction_type === 'Sale');
  const rentalTransactions = transactions.filter(t => t.transaction_type === 'Rent');
  const pendingApprovals = adminProperties.filter(p => (p.approvalStatus || 'Approved') === 'Pending');
  const approvedList = adminProperties.filter(p => (p.approvalStatus || 'Approved') === 'Approved');
  const rejectedList = adminProperties.filter(p => p.approvalStatus === 'Rejected');
  const approvalsViewRows = approvalTabFilter === 'All'
    ? adminProperties
    : adminProperties.filter(p => (p.approvalStatus || 'Approved') === approvalTabFilter);

  const activeTitle = ADMIN_SECTIONS.find(s => s.id === activeSection)?.label || 'Dashboard Overview';

  return (
    <div className="admin-console-root">
      {/* SEPARATE ENTERPRISE SIDEBAR (13 SECTIONS) */}
      <aside className="admin-enterprise-sidebar">
        <div className="admin-sidebar-brand">
          <div className="logo-icon-wrap">
            <Building2 size={20} color="#C6A34A" />
          </div>
          <div className="logo-text-wrap">
            <span className="brand-name">ARUNODAYA</span>
            <span className="brand-sub">EXECUTIVE ADMIN</span>
          </div>
        </div>

        <div className="admin-sidebar-header">
          <div className="avatar-circle">{currentUser?.name?.charAt(0) || 'H'}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#FFFFFF' }}>
              {currentUser?.name || 'Harshavardhan Reddy'}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--gold)', fontWeight: 700, textTransform: 'uppercase' }}>
              {currentUser?.role || 'Super Admin'}
            </div>
          </div>
        </div>

        <nav className="admin-sidebar-nav" aria-label="Admin Navigation">
          {ADMIN_SECTIONS.map(sec => {
            const IconComp = sec.icon;
            let badgeCount = null;
            if (sec.id === 'approvals' && pendingApprovals.length > 0) badgeCount = pendingApprovals.length;
            if (sec.id === 'propertyRequests' && (stats?.pendingPropertyRequests || propertyRequests.filter(r => r.status === 'Pending').length) > 0) {
              badgeCount = stats?.pendingPropertyRequests ?? propertyRequests.filter(r => r.status === 'Pending').length;
            }
            if (sec.id === 'buyerInquiries' && (stats?.newBuyerInquiries || 0) > 0) badgeCount = stats.newBuyerInquiries;
            if (sec.id === 'sellerInquiries' && (stats?.pendingSellerInquiries || 0) > 0) badgeCount = stats.pendingSellerInquiries;

            return (
              <button
                key={sec.id}
                type="button"
                className={`admin-side-btn ${activeSection === sec.id ? 'active' : ''}`}
                onClick={() => selectSection(sec.id)}
              >
                <IconComp size={16} />
                <span style={{ flexGrow: 1, textAlign: 'left' }}>{sec.label}</span>
                {badgeCount !== null && <span className="side-badge">{badgeCount}</span>}
              </button>
            );
          })}

          {/* 13th Item: Logout */}
          <button
            type="button"
            className="admin-side-btn logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span style={{ flexGrow: 1, textAlign: 'left' }}>Logout</span>
          </button>
        </nav>
      </aside>

      {/* WORKSPACE CONTENT */}
      <div className="admin-workspace">
        <header className="admin-topbar">
          <div>
            <span className="eyebrow" style={{ fontSize: '0.68rem', marginBottom: 2 }}>
              <ShieldCheck size={12} style={{ display: 'inline', marginRight: 4 }} />
              Management Operations • Indian Rupees (₹)
            </span>
            <h1 className="admin-topbar-title">{activeTitle}</h1>
          </div>
          <div className="admin-banner-actions">
            <Link to="/" className="btn btn-secondary btn-sm">
              <ExternalLink size={14} /> <span>User Website</span>
            </Link>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCsv}>
              <Download size={14} /> <span>Export CSV</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={openAddProperty}>
              <Plus size={15} /> <span>Add Property</span>
            </button>
          </div>
        </header>

        <main className="admin-main-content admin-main-panel">
          {/* 1. DASHBOARD OVERVIEW */}
          {activeSection === 'overview' && (
            <div>
              <div className="admin-stats-grid">
                <div className="admin-stat-card">
                  <div className="stat-card-icon-wrap" style={{ background: 'var(--primary-subtle)', color: 'var(--primary)' }}>
                    <Building2 size={21} />
                  </div>
                  <div>
                    <span className="admin-stat-label">Total Properties</span>
                    <h3 className="admin-stat-value font-serif">{stats?.totalCount ?? adminProperties.length}</h3>
                    <span className="admin-stat-sub">
                      {stats?.approvedCount ?? approvedList.length} Approved • {stats?.pendingCount ?? pendingApprovals.length} Pending • {stats?.rejectedCount ?? rejectedList.length} Rejected
                    </span>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <div className="stat-card-icon-wrap" style={{ background: 'var(--gold-light)', color: '#7D5E16' }}>
                    <TrendingUp size={21} />
                  </div>
                  <div>
                    <span className="admin-stat-label">Sale Portfolio Value</span>
                    <h3 className="admin-stat-value font-serif">{formatINRCompact(stats?.totalValuation || 0)}</h3>
                    <span className="admin-stat-sub">{stats?.forSaleCount ?? 0} Sale • {stats?.forRentCount ?? 0} Rentals</span>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <div className="stat-card-icon-wrap" style={{ background: '#E8F5E9', color: '#2E7D32' }}>
                    <Users size={21} />
                  </div>
                  <div>
                    <span className="admin-stat-label">Buyers & Sellers</span>
                    <h3 className="admin-stat-value font-serif">{stats?.totalBuyers ?? 0} / {stats?.totalSellers ?? sellerInquiries.length}</h3>
                    <span className="admin-stat-sub">Pending Inquiries: {stats?.pendingInquiries ?? ((stats?.newBuyerInquiries || 0) + (stats?.pendingSellerInquiries || 0))}</span>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <div className="stat-card-icon-wrap" style={{ background: '#E3F2FD', color: '#1565C0' }}>
                    <BadgeDollarSign size={21} />
                  </div>
                  <div>
                    <span className="admin-stat-label">Sales & Active Rent</span>
                    <h3 className="admin-stat-value font-serif">{formatINRCompact(stats?.closedSalesRevenue || 0)}</h3>
                    <span className="admin-stat-sub">Rent: {formatINR(stats?.activeRentMonthly || 0)}/mo</span>
                  </div>
                </div>
              </div>

              <div className="admin-overview-split">
                <div className="details-card-section" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 className="font-serif">Pending Property Approvals ({pendingApprovals.length})</h3>
                    <button className="btn btn-secondary btn-sm" onClick={() => selectSection('approvals')}>Review Queue</button>
                  </div>
                  {pendingApprovals.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)' }}>No listings pending approval.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                      {pendingApprovals.map(p => (
                        <div key={p.id} className="pending-item-row">
                          <div>
                            <strong>{p.title}</strong>
                            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{p.location} • {formatINR(p.price)}</div>
                          </div>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button className="btn btn-primary btn-sm" onClick={() => handleApprovalChange(p.id, 'Approved')}>Approve</button>
                            <button className="btn btn-secondary btn-sm" onClick={() => handleApprovalChange(p.id, 'Rejected')}>Reject</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="details-card-section" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 className="font-serif">Operations Snapshot</h3>
                    <button className="btn btn-secondary btn-sm" onClick={() => selectSection('buyerInquiries')}>Buyer Inquiries</button>
                  </div>
                  <div className="overview-summary-rows">
                    <div className="summary-kv">
                      <span>Property Requests (Pending / Total)</span>
                      <strong>
                        {stats?.pendingPropertyRequests ?? propertyRequests.filter(r => r.status === 'Pending').length} / {stats?.totalPropertyRequests ?? propertyRequests.length}
                      </strong>
                    </div>
                    <div className="summary-kv">
                      <span>Buyer Inquiries (New / Total)</span>
                      <strong>{stats?.newBuyerInquiries ?? 0} / {stats?.totalBuyerInquiries ?? buyerInquiries.length}</strong>
                    </div>
                    <div className="summary-kv">
                      <span>Seller Submissions (Pending / Total)</span>
                      <strong>{stats?.pendingSellerInquiries ?? 0} / {stats?.totalSellerInquiries ?? sellerInquiries.length}</strong>
                    </div>
                    <div className="summary-kv">
                      <span>Escrow Pipeline Volume</span>
                      <strong>{formatINR(stats?.escrowSalesVolume || 0)}</strong>
                    </div>
                    <div className="summary-kv">
                      <span>Recorded Commissions</span>
                      <strong>{formatINR(stats?.totalCommission || 0)}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. MANAGE PROPERTIES */}
          {activeSection === 'properties' && (
            <div className="admin-table-container">
              <div className="admin-table-controls">
                <div className="admin-search-wrap">
                  <Search size={18} />
                  <input
                    type="text"
                    placeholder="Search listings by city, title, or ID..."
                    value={propSearch}
                    onChange={e => setPropSearch(e.target.value)}
                    className="admin-search-input"
                  />
                </div>
                <div className="admin-table-filters">
                  <select value={propStatusFilter} onChange={e => setPropStatusFilter(e.target.value)} className="form-select form-select-sm">
                    <option value="All">All Statuses</option>
                    <option value="For Sale">For Sale</option>
                    <option value="For Rent">For Rent</option>
                  </select>
                  <select value={propApprovalFilter} onChange={e => setPropApprovalFilter(e.target.value)} className="form-select form-select-sm">
                    <option value="All">All Approvals</option>
                    <option value="Approved">Approved</option>
                    <option value="Pending">Pending</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                  <button type="button" className="btn btn-primary btn-sm" onClick={openAddProperty}>
                    <Plus size={16} /> <span>Add Property</span>
                  </button>
                </div>
              </div>

              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Category & Status</th>
                      <th>Approval</th>
                      <th>Location</th>
                      <th>Price (₹)</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProperties.map(p => (
                      <tr key={p.id}>
                        <td>
                          <div className="table-prop-cell">
                            <img src={p.images?.[0]} alt={p.title} className="table-thumb" />
                            <div>
                              <Link to={`/properties/${p.id}`} className="table-prop-title">{p.title}</Link>
                              <span className="table-prop-id">{p.id} • {p.bedrooms}bd / {p.bathrooms}ba</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${p.status === 'For Rent' ? 'badge-rent' : 'badge-sale'}`}>{p.status}</span>{' '}
                          <span className="badge badge-gold">{p.propertyType}</span>
                        </td>
                        <td>
                          <span className={`badge ${p.approvalStatus === 'Approved' ? 'badge-sale' : p.approvalStatus === 'Rejected' ? 'badge-danger' : 'badge-rent'}`}>
                            {p.approvalStatus || 'Approved'}
                          </span>
                        </td>
                        <td><MapPin size={13} style={{ display: 'inline', marginRight: 4 }} />{p.location}</td>
                        <td><strong className="table-price font-serif">{formatINR(p.price)}{p.status === 'For Rent' ? '/mo' : ''}</strong></td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="table-actions-group">
                            {p.approvalStatus !== 'Approved' && (
                              <button type="button" className="action-icon-btn action-view" title="Approve" onClick={() => handleApprovalChange(p.id, 'Approved')}><CheckCircle2 size={16} /></button>
                            )}
                            {p.approvalStatus !== 'Rejected' && (
                              <button type="button" className="action-icon-btn action-delete" title="Reject" onClick={() => handleApprovalChange(p.id, 'Rejected')}><XCircle size={16} /></button>
                            )}
                            <Link to={`/properties/${p.id}`} className="action-icon-btn action-view" title="View Public"><Eye size={16} /></Link>
                            <button type="button" className="action-icon-btn action-edit" title="Edit" onClick={() => openEditProperty(p)}><Edit3 size={16} /></button>
                            <button type="button" className="action-icon-btn action-delete" title="Delete" onClick={() => setDeleteTarget(p)}><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 2B. PROPERTY REQUESTS (CLIENT PURCHASE & VISIT WORKFLOW) */}
          {activeSection === 'propertyRequests' && (
            <div className="admin-table-container">
              <div className="admin-table-controls" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem' }}>
                <h3 className="font-serif">Client Property Requests ({propertyRequests.length})</h3>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {['All', 'Pending', 'Approved', 'Rejected'].map(st => (
                    <button
                      key={st}
                      type="button"
                      className={`btn btn-sm ${propReqFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setPropReqFilter(st)}
                    >
                      {st} ({st === 'All' ? propertyRequests.length : propertyRequests.filter(r => r.status === st).length})
                    </button>
                  ))}
                </div>
              </div>
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Client & Contact</th>
                      <th>Requested Property</th>
                      <th>Client Message</th>
                      <th>Request Date</th>
                      <th>Status & Visiting Schedule</th>
                      <th style={{ textAlign: 'right' }}>Decision Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {propertyRequests
                      .filter(r => propReqFilter === 'All' || r.status === propReqFilter)
                      .map(reqRow => (
                        <tr key={reqRow.id}>
                          <td>
                            <strong>{reqRow.client_name}</strong>
                            <div style={{ fontSize: '0.8rem', marginTop: 2 }}>
                              <Mail size={12} style={{ display: 'inline', marginRight: 4 }} />{reqRow.client_email}
                            </div>
                            {reqRow.client_phone && (
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                <Phone size={12} style={{ display: 'inline', marginRight: 4 }} />{reqRow.client_phone}
                              </div>
                            )}
                          </td>
                          <td>
                            <strong style={{ color: 'var(--primary)' }}>{reqRow.property_title}</strong>
                            <div className="table-prop-id">ID: {reqRow.property_id}</div>
                          </td>
                          <td style={{ maxWidth: 260 }}>
                            <p style={{ fontSize: '0.84rem', margin: 0 }}>{reqRow.message}</p>
                            {reqRow.admin_note && (
                              <div style={{ fontSize: '0.76rem', color: 'var(--primary)', marginTop: 4, fontWeight: 600 }}>
                                Note: {reqRow.admin_note}
                              </div>
                            )}
                          </td>
                          <td style={{ fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                            {reqRow.created_at ? reqRow.created_at.split(' ')[0] : '—'}
                          </td>
                          <td>
                            <span className={`badge ${
                              reqRow.status === 'Approved'
                                ? 'badge-sale'
                                : reqRow.status === 'Rejected'
                                  ? 'badge-danger'
                                  : 'badge-gold'
                            }`}>
                              {reqRow.status}
                            </span>
                            {reqRow.status === 'Approved' && reqRow.visit_date && (
                              <div style={{ fontSize: '0.78rem', marginTop: 6, color: 'var(--primary)' }}>
                                <div><strong>Visit Date:</strong> {reqRow.visit_date}</div>
                                <div><strong>Slots:</strong> {(reqRow.visit_time_slots || []).join(', ') || reqRow.visit_time_slots_text}</div>
                              </div>
                            )}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="table-actions-group">
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => openApprovePropertyRequest(reqRow)}
                              >
                                <Check size={14} /> Approve Request
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                style={{ color: 'var(--danger)', borderColor: 'rgba(214, 52, 71, 0.35)' }}
                                onClick={() => { setRejectReqTarget(reqRow); setRejectAdminNote(reqRow.admin_note || ''); }}
                              >
                                <XCircle size={14} /> Reject Request
                              </button>
                              <button
                                type="button"
                                className="action-icon-btn action-delete"
                                title="Delete Request"
                                onClick={() => handleDeletePropertyRequest(reqRow.id)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    {propertyRequests.filter(r => propReqFilter === 'All' || r.status === propReqFilter).length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem' }}>
                          No client property requests found for "{propReqFilter}".
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. BUYER INQUIRIES */}
          {activeSection === 'buyerInquiries' && (
            <div className="admin-table-container">
              <div className="admin-table-controls">
                <h3 className="font-serif">Buyer & Client Inquiries ({buyerInquiries.length})</h3>
              </div>
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>Property / Subject</th>
                      <th>Contact</th>
                      <th>Message & Admin Response</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Respond / Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {buyerInquiries.length === 0 ? (
                      <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem' }}>No buyer inquiries found.</td></tr>
                    ) : buyerInquiries.map(inq => (
                      <tr key={inq.id}>
                        <td><strong>{inq.sender_name}</strong><div className="table-prop-id">{inq.tour_type || inq.inquiry_type}</div></td>
                        <td><strong style={{ color: 'var(--primary)' }}>{inq.property_title}</strong></td>
                        <td>
                          <div style={{ fontSize: '0.82rem' }}><Mail size={12} style={{ display: 'inline', marginRight: 4 }} />{inq.sender_email}</div>
                          {inq.sender_phone && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}><Phone size={12} style={{ display: 'inline', marginRight: 4 }} />{inq.sender_phone}</div>}
                        </td>
                        <td style={{ maxWidth: 280 }}>
                          <p style={{ fontSize: '0.84rem' }}>{inq.message}</p>
                          {inq.admin_response && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--primary)', marginTop: 4, fontWeight: 600 }}>
                              Response: {inq.admin_response}
                            </div>
                          )}
                        </td>
                        <td>
                          <select value={inq.status} onChange={e => handleBuyerInquiryStatus(inq.id, e.target.value)} className="form-select form-select-sm">
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Scheduled">Scheduled</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="table-actions-group">
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => openReplyDialog('buyer', inq)}>
                              <Send size={13} /> Respond
                            </button>
                            <button type="button" className="action-icon-btn action-delete" onClick={() => handleDeleteBuyerInquiry(inq.id)}><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. SELLER INQUIRIES */}
          {activeSection === 'sellerInquiries' && (
            <div className="admin-table-container">
              <div className="admin-table-controls">
                <h3 className="font-serif">Seller Listing Submissions ({sellerInquiries.length})</h3>
              </div>
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Seller</th>
                      <th>Submitted Property</th>
                      <th>Expected Price (₹)</th>
                      <th>Status & Response</th>
                      <th style={{ textAlign: 'right' }}>Manage / Approve</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sellerInquiries.length === 0 ? (
                      <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2.5rem' }}>No seller submissions found.</td></tr>
                    ) : sellerInquiries.map(s => (
                      <tr key={s.id}>
                        <td>
                          <strong>{s.seller_name}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.seller_email}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{s.seller_phone}</div>
                        </td>
                        <td>
                          <strong>{s.property_title}</strong>
                          <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{s.property_type} • {s.location}</div>
                          <div className="table-prop-id">{s.bedrooms}bd / {s.bathrooms}ba • {s.area_sqft?.toLocaleString()} sqft</div>
                        </td>
                        <td><strong className="font-serif">{formatINR(s.expected_price)}</strong></td>
                        <td>
                          <span className={`badge ${s.status === 'Approved' ? 'badge-sale' : s.status === 'Rejected' ? 'badge-danger' : 'badge-rent'}`}>
                            {s.status}
                          </span>
                          {s.admin_response && (
                            <div style={{ fontSize: '0.76rem', color: 'var(--primary)', marginTop: 4 }}>{s.admin_response}</div>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="table-actions-group">
                            {s.status !== 'Approved' && (
                              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleSellerAction(s.id, { action: 'approve_publish' })}>
                                <Check size={14} /> Approve & Publish
                              </button>
                            )}
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => openReplyDialog('seller', s)}>Respond</button>
                            {s.status !== 'Rejected' && s.status !== 'Approved' && (
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleSellerAction(s.id, { status: 'Rejected' })}>Reject</button>
                            )}
                            <button type="button" className="action-icon-btn action-delete" onClick={() => handleDeleteSellerInquiry(s.id)}><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. MANAGE USERS */}
          {activeSection === 'users' && (
            <div className="admin-table-container">
              <div className="admin-table-controls">
                <h3 className="font-serif">Registered Users & Roles ({usersList.length})</h3>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setUserModalOpen(true)}>
                  <Plus size={16} /> <span>Create User</span>
                </button>
              </div>
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email & Phone</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map(u => (
                      <tr key={u.id}>
                        <td><strong>{u.name}</strong><div className="table-prop-id">{u.id}</div></td>
                        <td><div>{u.email}</div><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.phone || '—'}</div></td>
                        <td>
                          {u.role === 'Super Admin' ? (
                            <span className="badge badge-gold">Super Admin</span>
                          ) : (
                            <select value={u.role} onChange={e => handleUpdateUser(u.id, { role: e.target.value })} className="form-select form-select-sm">
                              <option value="client">Client</option>
                              <option value="agent">Agent</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}
                        </td>
                        <td><span className={`badge ${u.status === 'Suspended' ? 'badge-danger' : 'badge-sale'}`}>{u.status || 'Active'}</span></td>
                        <td style={{ textAlign: 'right' }}>
                          {u.role !== 'Super Admin' && (
                            <div className="table-actions-group">
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleUpdateUser(u.id, { status: u.status === 'Suspended' ? 'Active' : 'Suspended' })}>
                                {u.status === 'Suspended' ? 'Activate' : 'Suspend'}
                              </button>
                              <button type="button" className="action-icon-btn action-delete" onClick={() => handleDeleteUser(u.id)}><Trash2 size={16} /></button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. MANAGE AGENTS */}
          {activeSection === 'agents' && (
            <div className="admin-table-container">
              <div className="admin-table-controls">
                <h3 className="font-serif">Property Advisors ({agentsList.length})</h3>
                <button type="button" className="btn btn-primary btn-sm" onClick={openAddAgent}>
                  <Plus size={16} /> <span>Add Agent</span>
                </button>
              </div>
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Advisor</th>
                      <th>Specialty & Experience</th>
                      <th>Contact</th>
                      <th>Deals</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agentsList.map(a => (
                      <tr key={a.id}>
                        <td>
                          <div className="table-prop-cell">
                            <img src={a.avatar} alt={a.name} className="table-thumb" style={{ borderRadius: '50%', width: 42, height: 42 }} />
                            <div><strong>{a.name}</strong><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{a.title}</div></div>
                          </div>
                        </td>
                        <td><div>{a.specialty}</div><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{a.experience_years} yrs exp</div></td>
                        <td><div style={{ fontSize: '0.82rem' }}>{a.email}</div><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{a.phone}</div></td>
                        <td><strong>{a.deals_closed} Deals</strong> • {a.rating} ★</td>
                        <td><span className={`badge ${a.status === 'Active' ? 'badge-sale' : 'badge-rent'}`}>{a.status}</span></td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="table-actions-group">
                            <button type="button" className="action-icon-btn action-edit" onClick={() => openEditAgent(a)}><Edit3 size={16} /></button>
                            <button type="button" className="action-icon-btn action-delete" onClick={() => handleDeleteAgent(a.id)}><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. PROPERTY APPROVALS */}
          {activeSection === 'approvals' && (
            <div className="admin-table-container">
              <div className="admin-table-controls">
                <div>
                  <h3 className="font-serif">Listing Approvals Queue</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Approved: <strong>{approvedList.length}</strong> • Pending: <strong>{pendingApprovals.length}</strong> • Rejected: <strong>{rejectedList.length}</strong>
                  </p>
                </div>
                <div className="filter-pill-group" style={{ minWidth: 320 }}>
                  {['Pending', 'Approved', 'Rejected', 'All'].map(tab => (
                    <button key={tab} type="button" className={`filter-pill ${approvalTabFilter === tab ? 'active' : ''}`} onClick={() => setApprovalTabFilter(tab)}>
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Category</th>
                      <th>Location</th>
                      <th>Price (₹)</th>
                      <th>Current Approval</th>
                      <th style={{ textAlign: 'right' }}>Decision</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvalsViewRows.length === 0 ? (
                      <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>No listings under "{approvalTabFilter}".</td></tr>
                    ) : approvalsViewRows.map(p => (
                      <tr key={p.id}>
                        <td><strong>{p.title}</strong><div className="table-prop-id">{p.status}</div></td>
                        <td><span className="badge badge-gold">{p.propertyType}</span></td>
                        <td>{p.location}</td>
                        <td><strong>{formatINR(p.price)}</strong></td>
                        <td>
                          <span className={`badge ${p.approvalStatus === 'Approved' ? 'badge-sale' : p.approvalStatus === 'Rejected' ? 'badge-danger' : 'badge-rent'}`}>
                            {p.approvalStatus || 'Approved'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="table-actions-group">
                            {p.approvalStatus !== 'Approved' && (
                              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleApprovalChange(p.id, 'Approved')}>Approve</button>
                            )}
                            {p.approvalStatus !== 'Rejected' && (
                              <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleApprovalChange(p.id, 'Rejected')}>Reject</button>
                            )}
                            <Link to={`/properties/${p.id}`} className="action-icon-btn action-view"><Eye size={16} /></Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 8. SALES MANAGEMENT */}
          {activeSection === 'sales' && (
            <div className="admin-table-container">
              <div className="admin-table-controls">
                <div>
                  <h3 className="font-serif">Sales Management (INR)</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Closed Sales: <strong>{formatINR(stats?.closedSalesRevenue || 0)}</strong> • In Escrow: <strong>{formatINR(stats?.escrowSalesVolume || 0)}</strong>
                  </p>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openAddTransaction('Sale')}>
                  <Plus size={16} /> <span>Record Sale Deal</span>
                </button>
              </div>
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Buyer</th>
                      <th>Advisor</th>
                      <th>Sale Value (₹)</th>
                      <th>Commission (₹)</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salesTransactions.length === 0 ? (
                      <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>No sales deals recorded.</td></tr>
                    ) : salesTransactions.map(tx => (
                      <tr key={tx.id}>
                        <td><strong>{tx.property_title}</strong><div className="table-prop-id">{tx.start_date}</div></td>
                        <td><div>{tx.client_name}</div><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{tx.client_email}</div></td>
                        <td>{tx.agent_name}</td>
                        <td><strong className="font-serif">{formatINR(tx.amount)}</strong></td>
                        <td>{formatINR(tx.commission || 0)}</td>
                        <td>
                          <select value={tx.status} onChange={e => handleUpdateTransactionStatus(tx.id, e.target.value)} className="form-select form-select-sm">
                            <option value="In Escrow">In Escrow</option>
                            <option value="Closed">Closed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button type="button" className="action-icon-btn action-delete" onClick={() => handleDeleteTransaction(tx.id)}><Trash2 size={16} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 9. RENTAL MANAGEMENT */}
          {activeSection === 'rentals' && (
            <div className="admin-table-container">
              <div className="admin-table-controls">
                <div>
                  <h3 className="font-serif">Rental Management (INR)</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Active Monthly Rent: <strong>{formatINR(stats?.activeRentMonthly || 0)} / month</strong>
                  </p>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openAddTransaction('Rent')}>
                  <Plus size={16} /> <span>Record Rental Lease</span>
                </button>
              </div>
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Tenant</th>
                      <th>Advisor</th>
                      <th>Monthly Rent (₹)</th>
                      <th>Lease Term</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rentalTransactions.length === 0 ? (
                      <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>No rental leases recorded.</td></tr>
                    ) : rentalTransactions.map(tx => (
                      <tr key={tx.id}>
                        <td><strong>{tx.property_title}</strong></td>
                        <td><div>{tx.client_name}</div><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{tx.client_email}</div></td>
                        <td>{tx.agent_name}</td>
                        <td><strong className="font-serif">{formatINR(tx.amount)}/mo</strong></td>
                        <td style={{ fontSize: '0.82rem' }}>{tx.start_date} → {tx.end_date || 'Ongoing'}</td>
                        <td>
                          <select value={tx.status} onChange={e => handleUpdateTransactionStatus(tx.id, e.target.value)} className="form-select form-select-sm">
                            <option value="Active">Active</option>
                            <option value="Pending">Pending</option>
                            <option value="Expired">Expired</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button type="button" className="action-icon-btn action-delete" onClick={() => handleDeleteTransaction(tx.id)}><Trash2 size={16} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 10. REVIEWS & FEEDBACK */}
          {activeSection === 'reviews' && (
            <div className="admin-table-container">
              <div className="admin-table-controls">
                <h3 className="font-serif">Reviews & Feedback ({reviewsList.length})</h3>
                <span className="badge badge-gold">Avg Rating: {stats?.avgRating ?? 5.0} ★</span>
              </div>
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Reviewer</th>
                      <th>Rating</th>
                      <th>Comment</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviewsList.map(r => (
                      <tr key={r.id}>
                        <td><strong>{r.reviewer_name}</strong><div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{r.reviewer_role}</div></td>
                        <td><span style={{ color: 'var(--gold)', fontWeight: 700 }}>{'★'.repeat(r.rating)}</span></td>
                        <td style={{ maxWidth: 340 }}><p style={{ fontSize: '0.86rem' }}>{r.comment}</p></td>
                        <td>
                          <select value={r.status} onChange={e => handleUpdateReviewStatus(r.id, e.target.value)} className="form-select form-select-sm">
                            <option value="Published">Published</option>
                            <option value="Pending">Pending</option>
                            <option value="Hidden">Hidden</option>
                          </select>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button type="button" className="action-icon-btn action-delete" onClick={() => handleDeleteReview(r.id)}><Trash2 size={16} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 11. ANALYTICS & REPORTS */}
          {activeSection === 'analytics' && (
            <div>
              <div className="details-card-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <h3 className="font-serif" style={{ border: 'none', padding: 0, margin: 0 }}>Portfolio Analytics & Financial Reports (₹ INR)</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Live aggregations from SQLite across South Indian categories and locations.</p>
                </div>
                <button type="button" className="btn btn-primary" onClick={handleExportCsv}>
                  <Download size={16} /> <span>Download Portfolio CSV</span>
                </button>
              </div>

              <div className="admin-overview-split">
                <div className="details-card-section">
                  <h4 className="font-serif" style={{ marginBottom: '1rem' }}>Breakdown by Property Category</h4>
                  {(stats?.byType || []).map(row => {
                    const pct = stats?.totalCount ? Math.round((row.count / stats.totalCount) * 100) : 0;
                    return (
                      <div key={row.type} style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 4 }}>
                          <strong>{row.type} ({row.count})</strong>
                          <span>{formatINRCompact(row.totalValue)} • {pct}%</span>
                        </div>
                        <div className="analytics-bar-track"><div className="analytics-bar-fill" style={{ width: `${pct}%` }}></div></div>
                      </div>
                    );
                  })}
                </div>

                <div className="details-card-section">
                  <h4 className="font-serif" style={{ marginBottom: '1rem' }}>Concentration by South Indian Location</h4>
                  {(stats?.byLocation || []).map(row => {
                    const pct = stats?.totalCount ? Math.round((row.count / stats.totalCount) * 100) : 0;
                    return (
                      <div key={row.location} style={{ marginBottom: '0.85rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 3 }}>
                          <strong>{row.location} ({row.count})</strong>
                          <span>{formatINRCompact(row.totalValue)} • {pct}%</span>
                        </div>
                        <div className="analytics-bar-track"><div className="analytics-bar-fill" style={{ width: `${pct}%`, background: 'var(--gold)' }}></div></div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 12. SETTINGS */}
          {activeSection === 'settings' && (
            <div className="admin-overview-split">
              <div className="details-card-section">
                <h3 className="section-heading font-serif">Company Branding & Settings</h3>
                <form onSubmit={handleSaveSettings}>
                  <div className="form-group">
                    <label className="form-label">Website Name</label>
                    <input type="text" className="form-input" value={settingsForm.site_name || ''} onChange={e => setSettingsForm({ ...settingsForm, site_name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Hero Tagline</label>
                    <input type="text" className="form-input" value={settingsForm.tagline || ''} onChange={e => setSettingsForm({ ...settingsForm, tagline: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Managing Director Name</label>
                    <input type="text" className="form-input" value={settingsForm.admin_display_name || ''} onChange={e => setSettingsForm({ ...settingsForm, admin_display_name: e.target.value })} />
                  </div>
                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Contact Email</label>
                      <input type="email" className="form-input" value={settingsForm.contact_email || ''} onChange={e => setSettingsForm({ ...settingsForm, contact_email: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input type="text" className="form-input" value={settingsForm.contact_phone || ''} onChange={e => setSettingsForm({ ...settingsForm, contact_phone: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Headquarters Address</label>
                    <input type="text" className="form-input" value={settingsForm.office_address || ''} onChange={e => setSettingsForm({ ...settingsForm, office_address: e.target.value })} />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    <Check size={16} /> <span>Save Settings</span>
                  </button>
                </form>
              </div>

              <div className="details-card-section">
                <h3 className="section-heading font-serif">Super Admin Security — Change Password</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.2rem' }}>
                  Update your password securely (salted & hashed with PBKDF2 SHA-512 on the server).
                </p>
                <form onSubmit={handleChangePasswordSubmit}>
                  <div className="form-group">
                    <label className="form-label">Current Password *</label>
                    <div className="input-with-icon"><Lock size={16} /><input type="password" required className="form-input" value={pwdForm.currentPassword} onChange={e => setPwdForm({ ...pwdForm, currentPassword: e.target.value })} /></div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password (min 6 chars) *</label>
                    <div className="input-with-icon"><Lock size={16} /><input type="password" required minLength={6} className="form-input" value={pwdForm.newPassword} onChange={e => setPwdForm({ ...pwdForm, newPassword: e.target.value })} /></div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm New Password *</label>
                    <div className="input-with-icon"><Lock size={16} /><input type="password" required className="form-input" value={pwdForm.confirmPassword} onChange={e => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })} /></div>
                  </div>
                  <button type="submit" className="btn btn-gold"><ShieldCheck size={16} /> <span>Update Password</span></button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Property Modal (INR + Detailed Address, Locality & Optional Map Coordinates) */}
      <Modal isOpen={propModalOpen} onClose={() => setPropModalOpen(false)} title={editingProperty ? 'Edit Property Listing' : 'Add South Indian Property'} maxWidth="780px">
        <form onSubmit={handleSaveProperty}>
          <div className="form-group">
            <label className="form-label">Property Name / Title *</label>
            <input type="text" required className="form-input" value={propForm.title} onChange={e => setPropForm({ ...propForm, title: e.target.value })} />
          </div>
          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">Price (₹ INR) *</label>
              <input type="number" required className="form-input" value={propForm.price} onChange={e => setPropForm({ ...propForm, price: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Sale / Rent</label>
              <select className="form-select" value={propForm.status} onChange={e => setPropForm({ ...propForm, status: e.target.value })}>
                <option value="For Sale">For Sale</option>
                <option value="For Rent">For Rent</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Approval Status</label>
              <select className="form-select" value={propForm.approvalStatus} onChange={e => setPropForm({ ...propForm, approvalStatus: e.target.value })}>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">Property Type *</label>
              <select className="form-select" value={propForm.propertyType} onChange={e => setPropForm({ ...propForm, propertyType: e.target.value })}>
                {PROPERTY_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Furnishing Status</label>
              <select className="form-select" value={propForm.furnishingStatus} onChange={e => setPropForm({ ...propForm, furnishingStatus: e.target.value })}>
                <option value="Furnished">Furnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Unfurnished">Unfurnished</option>
                <option value="Open Plot">Open Plot</option>
                <option value="Agricultural Land">Agricultural Land</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Plot / Site Area</label>
              <input type="text" className="form-input" placeholder="e.g. 260 Sq. Yards" value={propForm.lotSize} onChange={e => setPropForm({ ...propForm, lotSize: e.target.value })} />
            </div>
          </div>

          {/* Separate Address & Location Fields */}
          <div style={{ padding: '0.9rem', background: 'var(--bg-page)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '0.65rem' }}>
              Destination & Structured Address
            </div>
            <div className="form-group">
              <label className="form-label">Select Destination Hub (Auto-fills State, District, City)</label>
              <select
                className="form-select"
                value={propForm.city}
                onChange={e => {
                  const found = SOUTH_INDIAN_LOCATIONS.find(l => l.city === e.target.value);
                  if (found) {
                    setPropForm(prev => ({
                      ...prev,
                      state: found.state,
                      district: found.district || found.city,
                      city: found.city,
                      locality: prev.locality || found.city,
                      mandal: prev.mandal || `${found.city} Mandal`
                    }));
                  } else {
                    setPropForm(prev => ({ ...prev, city: e.target.value }));
                  }
                }}
              >
                {SOUTH_INDIAN_LOCATIONS.map(l => (
                  <option key={l.city} value={l.city}>{l.displayName} ({l.state})</option>
                ))}
              </select>
            </div>
            <div className="form-row-3">
              <div className="form-group">
                <label className="form-label">State *</label>
                <select className="form-select" value={propForm.state} onChange={e => setPropForm({ ...propForm, state: e.target.value })}>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Telangana">Telangana</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">District *</label>
                <input type="text" required className="form-input" placeholder="e.g. Srikakulam" value={propForm.district} onChange={e => setPropForm({ ...propForm, district: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">City / Town *</label>
                <input type="text" required className="form-input" placeholder="e.g. Vijayawada / Pathapatnam" value={propForm.city} onChange={e => setPropForm({ ...propForm, city: e.target.value })} />
              </div>
            </div>
            <div className="form-row-3">
              <div className="form-group">
                <label className="form-label">Mandal *</label>
                <input type="text" required className="form-input" placeholder="e.g. Pathapatnam Mandal" value={propForm.mandal} onChange={e => setPropForm({ ...propForm, mandal: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Village / Locality *</label>
                <input type="text" required className="form-input" placeholder="e.g. Korasavada / Tekkali" value={propForm.locality} onChange={e => setPropForm({ ...propForm, locality: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Street / Area (Optional)</label>
                <input type="text" className="form-input" placeholder="Only if verified" value={propForm.streetArea} onChange={e => setPropForm({ ...propForm, streetArea: e.target.value })} />
              </div>
            </div>
            <div className="form-row-3">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">PIN Code (Optional)</label>
                <input type="text" className="form-input" placeholder="Only if verified" value={propForm.pinCode} onChange={e => setPropForm({ ...propForm, pinCode: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Latitude (Optional)</label>
                <input type="number" step="any" className="form-input" placeholder="e.g. 18.75" value={propForm.latitude} onChange={e => setPropForm({ ...propForm, latitude: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Longitude (Optional)</label>
                <input type="number" step="any" className="form-input" placeholder="e.g. 84.08" value={propForm.longitude} onChange={e => setPropForm({ ...propForm, longitude: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="form-row-3">
            <div className="form-group"><label className="form-label">Bedrooms</label><input type="number" min="0" className="form-input" value={propForm.bedrooms} onChange={e => setPropForm({ ...propForm, bedrooms: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Bathrooms</label><input type="number" min="0" step="0.5" className="form-input" value={propForm.bathrooms} onChange={e => setPropForm({ ...propForm, bathrooms: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Built-up Area (Sq Ft)</label><input type="number" min="0" className="form-input" value={propForm.areaSqFt} onChange={e => setPropForm({ ...propForm, areaSqFt: e.target.value, builtUpArea: e.target.value })} /></div>
          </div>
          <div className="form-group">
            <label className="form-label">Property Image (Upload File or Path / URL)</label>
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <input type="text" className="form-input" style={{ flex: '1 1 260px' }} placeholder="/assets/properties/property-001/exterior.jpg or https://..." value={propForm.imageUrl} onChange={e => setPropForm({ ...propForm, imageUrl: e.target.value })} />
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', margin: 0 }}>
                <span>{uploadingImage ? 'Uploading...' : 'Upload Image File'}</span>
                <input type="file" accept="image/*" onChange={handleImageFileUpload} style={{ display: 'none' }} />
              </label>
            </div>
            {propForm.imageUrl && (
              <div style={{ marginTop: '0.55rem' }}>
                <img src={propForm.imageUrl} alt="Property preview" style={{ width: 120, height: 76, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--border)' }} />
              </div>
            )}
          </div>
          <div className="form-group"><label className="form-label">Description *</label><textarea rows={3} required className="form-textarea" value={propForm.description} onChange={e => setPropForm({ ...propForm, description: e.target.value })} /></div>
          <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.6rem' }}>
            <input type="checkbox" id="prop-feat" checked={propForm.featured} onChange={e => setPropForm({ ...propForm, featured: e.target.checked })} />
            <label htmlFor="prop-feat" className="form-label" style={{ marginBottom: 0 }}>Highlight on User Homepage</label>
          </div>
          <div className="modal-footer" style={{ borderTop: 'none', padding: '0.5rem 0 0 0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setPropModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingProperty ? 'Update Property' : 'Save Property'}</button>
          </div>
        </form>
      </Modal>

      {/* Respond to Buyer / Seller Inquiry Modal */}
      <Modal isOpen={Boolean(replyModal)} onClose={() => setReplyModal(null)} title={`Respond to ${replyModal?.kind === 'seller' ? 'Seller Submission' : 'Buyer Inquiry'}`}>
        {replyModal && (
          <form onSubmit={handleSubmitReply}>
            <div style={{ background: 'var(--bg-page)', padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', marginBottom: '1rem' }}>
              <strong>{replyModal.row.property_title}</strong>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                From: {replyModal.row.sender_name || replyModal.row.seller_name} ({replyModal.row.sender_email || replyModal.row.seller_email})
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Update Status</label>
              <select className="form-select" value={replyStatus} onChange={e => setReplyStatus(e.target.value)}>
                {replyModal.kind === 'buyer' ? (
                  <>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Closed">Closed</option>
                  </>
                ) : (
                  <>
                    <option value="Pending Review">Pending Review</option>
                    <option value="Valuation Sent">Valuation Sent</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </>
                )}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Admin Response / Advisory Notes</label>
              <textarea rows={4} required className="form-textarea" value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Write your response or next step notes..." />
            </div>
            <div className="modal-footer" style={{ borderTop: 'none', padding: 0 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setReplyModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Response</button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Property Modal */}
      <Modal isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Confirm Property Deletion" maxWidth="440px">
        <AlertTriangle size={46} color="var(--danger)" style={{ margin: '0 auto 1rem auto' }} />
        <p style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          Permanently delete <strong>"{deleteTarget?.title}"</strong> from the database?
        </p>
        <div className="modal-footer" style={{ borderTop: 'none', justifyContent: 'center' }}>
          <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button type="button" className="btn btn-primary" style={{ background: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={handleConfirmDeleteProperty}>Delete</button>
        </div>
      </Modal>

      {/* Create User Modal */}
      <Modal isOpen={userModalOpen} onClose={() => setUserModalOpen(false)} title="Create User Account">
        <form onSubmit={handleAddUser}>
          <div className="form-group"><label className="form-label">Full Name *</label><input type="text" required className="form-input" value={newUserForm.name} onChange={e => setNewUserForm({ ...newUserForm, name: e.target.value })} /></div>
          <div className="form-row-2">
            <div className="form-group"><label className="form-label">Email *</label><input type="email" required className="form-input" value={newUserForm.email} onChange={e => setNewUserForm({ ...newUserForm, email: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Phone</label><input type="text" className="form-input" value={newUserForm.phone} onChange={e => setNewUserForm({ ...newUserForm, phone: e.target.value })} /></div>
          </div>
          <div className="form-row-2">
            <div className="form-group"><label className="form-label">Password *</label><input type="password" required minLength={6} className="form-input" value={newUserForm.password} onChange={e => setNewUserForm({ ...newUserForm, password: e.target.value })} /></div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={newUserForm.role} onChange={e => setNewUserForm({ ...newUserForm, role: e.target.value })}>
                <option value="client">Client</option>
                <option value="agent">Agent</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="modal-footer" style={{ borderTop: 'none', padding: '0.5rem 0 0 0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setUserModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create User</button>
          </div>
        </form>
      </Modal>

      {/* Add/Edit Agent Modal */}
      <Modal isOpen={agentModalOpen} onClose={() => setAgentModalOpen(false)} title={editingAgent ? 'Edit Advisor Profile' : 'Add Advisor'}>
        <form onSubmit={handleSaveAgent}>
          <div className="form-row-2">
            <div className="form-group"><label className="form-label">Advisor Name *</label><input type="text" required className="form-input" value={agentForm.name} onChange={e => setAgentForm({ ...agentForm, name: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Title</label><input type="text" className="form-input" value={agentForm.title} onChange={e => setAgentForm({ ...agentForm, title: e.target.value })} /></div>
          </div>
          <div className="form-row-2">
            <div className="form-group"><label className="form-label">Email *</label><input type="email" required className="form-input" value={agentForm.email} onChange={e => setAgentForm({ ...agentForm, email: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Phone</label><input type="text" className="form-input" value={agentForm.phone} onChange={e => setAgentForm({ ...agentForm, phone: e.target.value })} /></div>
          </div>
          <div className="form-row-3">
            <div className="form-group"><label className="form-label">Specialty</label><input type="text" className="form-input" value={agentForm.specialty} onChange={e => setAgentForm({ ...agentForm, specialty: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Experience (Yrs)</label><input type="number" className="form-input" value={agentForm.experience_years} onChange={e => setAgentForm({ ...agentForm, experience_years: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Deals Closed</label><input type="number" className="form-input" value={agentForm.deals_closed} onChange={e => setAgentForm({ ...agentForm, deals_closed: e.target.value })} /></div>
          </div>
          <div className="form-group"><label className="form-label">Bio</label><textarea rows={3} className="form-textarea" value={agentForm.bio} onChange={e => setAgentForm({ ...agentForm, bio: e.target.value })} /></div>
          <div className="modal-footer" style={{ borderTop: 'none', padding: '0.5rem 0 0 0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setAgentModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Advisor</button>
          </div>
        </form>
      </Modal>

      {/* Add Sale / Rental Modal (INR) */}
      <Modal isOpen={txModalOpen} onClose={() => setTxModalOpen(false)} title={`Record ${txTypeMode === 'Rent' ? 'Rental Lease' : 'Sales Deal'} (₹)`}>
        <form onSubmit={handleSaveTransaction}>
          <div className="form-group">
            <label className="form-label">Property *</label>
            <select
              className="form-select"
              value={txForm.propertyId}
              onChange={e => {
                const chosen = adminProperties.find(p => p.id === e.target.value);
                setTxForm({ ...txForm, propertyId: e.target.value, propertyTitle: chosen?.title || '', amount: chosen?.price || txForm.amount });
              }}
            >
              {adminProperties.map(p => <option key={p.id} value={p.id}>{p.title} ({p.status})</option>)}
            </select>
          </div>
          <div className="form-row-2">
            <div className="form-group"><label className="form-label">{txTypeMode === 'Rent' ? 'Tenant Name *' : 'Buyer Name *'}</label><input type="text" required className="form-input" value={txForm.clientName} onChange={e => setTxForm({ ...txForm, clientName: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Client Email</label><input type="email" className="form-input" value={txForm.clientEmail} onChange={e => setTxForm({ ...txForm, clientEmail: e.target.value })} /></div>
          </div>
          <div className="form-row-2">
            <div className="form-group"><label className="form-label">{txTypeMode === 'Rent' ? 'Monthly Rent (₹ INR) *' : 'Sale Amount (₹ INR) *'}</label><input type="number" required className="form-input" value={txForm.amount} onChange={e => setTxForm({ ...txForm, amount: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Commission (₹ INR)</label><input type="number" className="form-input" value={txForm.commission} onChange={e => setTxForm({ ...txForm, commission: e.target.value })} /></div>
          </div>
          <div className="form-row-2">
            <div className="form-group"><label className="form-label">Start / Closing Date</label><input type="date" className="form-input" value={txForm.startDate} onChange={e => setTxForm({ ...txForm, startDate: e.target.value })} /></div>
            {txTypeMode === 'Rent' && (
              <div className="form-group"><label className="form-label">Lease End Date</label><input type="date" className="form-input" value={txForm.endDate} onChange={e => setTxForm({ ...txForm, endDate: e.target.value })} /></div>
            )}
          </div>
          <div className="modal-footer" style={{ borderTop: 'none', padding: '0.5rem 0 0 0' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setTxModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Record</button>
          </div>
        </form>
      </Modal>

      {/* Approve Property Request & Schedule Visit Modal */}
      <Modal
        isOpen={Boolean(approveReqTarget)}
        onClose={() => setApproveReqTarget(null)}
        title="Approve Request & Schedule Property Visit"
        maxWidth="560px"
      >
        {approveReqTarget && (
          <form onSubmit={handleConfirmApproveRequest}>
            <div style={{ marginBottom: '1rem', padding: '0.85rem 1rem', background: 'var(--surface-alt)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.85rem' }}>
                <strong>Client:</strong> {approveReqTarget.client_name} ({approveReqTarget.client_email})
              </div>
              <div style={{ fontSize: '0.85rem', marginTop: '0.2rem' }}>
                <strong>Property:</strong> {approveReqTarget.property_title} ({approveReqTarget.property_id})
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="visit-date-input">Property Visit Date *</label>
              <input
                id="visit-date-input"
                type="date"
                required
                className="form-input"
                value={visitDateInput}
                onChange={(e) => setVisitDateInput(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Available Visiting Time Slots *</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
                {DEFAULT_VISIT_SLOTS.map(slot => {
                  const selected = selectedVisitSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => toggleVisitSlot(slot)}
                    >
                      <Clock size={13} />
                      <span>{slot}</span>
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                className="form-input"
                placeholder="Optional additional time slots (comma separated, e.g. 06:00 PM - 07:00 PM)"
                value={customVisitSlots}
                onChange={(e) => setCustomVisitSlots(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Advisory Note to Client (Optional)</label>
              <textarea
                rows={3}
                className="form-textarea"
                placeholder="e.g. Gate pass & advisory escort confirmed for your visit."
                value={approveAdminNote}
                onChange={(e) => setApproveAdminNote(e.target.value)}
              />
            </div>

            <div className="modal-footer" style={{ borderTop: 'none', padding: '0.5rem 0 0 0' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setApproveReqTarget(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">
                <CheckCircle2 size={16} />
                <span>Confirm Approval & Save Schedule</span>
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Reject Property Request Modal */}
      <Modal
        isOpen={Boolean(rejectReqTarget)}
        onClose={() => setRejectReqTarget(null)}
        title="Reject Property Request"
        maxWidth="480px"
      >
        {rejectReqTarget && (
          <form onSubmit={handleConfirmRejectRequest}>
            <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
              Reject the property request from <strong>{rejectReqTarget.client_name}</strong> for{' '}
              <strong>{rejectReqTarget.property_title}</strong>? No visiting schedule will be shared.
            </p>
            <div className="form-group">
              <label className="form-label">Rejection Reason / Note (Optional)</label>
              <textarea
                rows={3}
                className="form-textarea"
                placeholder="Provide an optional message for the client..."
                value={rejectAdminNote}
                onChange={(e) => setRejectAdminNote(e.target.value)}
              />
            </div>
            <div className="modal-footer" style={{ borderTop: 'none', padding: '0.5rem 0 0 0' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setRejectReqTarget(null)}>Cancel</button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ background: 'var(--danger)', borderColor: 'var(--danger)' }}
              >
                <XCircle size={16} />
                <span>Confirm Rejection</span>
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
