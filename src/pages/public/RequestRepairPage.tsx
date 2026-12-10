import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  MapPin,
  Upload,
  X,
  Crosshair,
  Lock,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/Toast';
import { createRepairRequest } from '../../services/repairService';
import {
  DEVICE_CATEGORIES,
  type DeviceCategory,
  type ServiceMethod,
  type ServiceType,
} from '../../types/database';

const STEP_LABELS = [
  'Device',
  'Problem',
  'Customer',
  'Preferences',
  'Location',
  'Review',
];

export const RequestRepairPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const initialCat = (searchParams.get('category') as DeviceCategory) || 'Smartphone';
  const [step, setStep] = useState(1);
  const [availableServices, setAvailableServices] = useState<ServiceType[]>([]);

  // Step 1: Device
  const [deviceCategory, setDeviceCategory] = useState<DeviceCategory>(
    DEVICE_CATEGORIES.includes(initialCat) ? initialCat : 'Smartphone'
  );
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');

  // Step 2: Problem
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [problemSummary, setProblemSummary] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);

  // Step 3: Customer
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  // Step 4: Preferences
  const [preferredDate, setPreferredDate] = useState('');
  const [serviceMethod, setServiceMethod] = useState<ServiceMethod>('Drop-off');
  const [additionalInstructions, setAdditionalInstructions] = useState('');

  // Step 5: Location
  const [streetAddress, setStreetAddress] = useState('');
  const [barangay, setBarangay] = useState('');
  const [city, setCity] = useState('Mati City');
  const [province, setProvince] = useState('Davao Oriental');
  const [landmark, setLandmark] = useState('');
  const [latitude, setLatitude] = useState<number | null>(6.9551);
  const [longitude, setLongitude] = useState<number | null>(126.2166);

  // Step 6: Review & Submit
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdNumber, setCreatedNumber] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setContactName((prev) => prev || profile.full_name);
      setContactEmail((prev) => prev || profile.email);
      setContactPhone((prev) => prev || profile.phone_number || '');
      if (profile.street_address) setStreetAddress(profile.street_address);
      if (profile.barangay) setBarangay(profile.barangay);
      if (profile.city) setCity(profile.city);
      if (profile.province) setProvince(profile.province);
    }
  }, [profile]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from('service_types')
      .select('*')
      .eq('is_active', true)
      .order('service_name')
      .then(({ data }) => {
        if (data) setAvailableServices(data as ServiceType[]);
      });
  }, []);

  const categoryServices = availableServices.filter((s) => s.device_category === deviceCategory);
  const selectedServices = availableServices.filter((s) => selectedServiceIds.includes(s.id));
  const totalEstimate = selectedServices.reduce((sum, s) => sum + Number(s.estimated_price), 0);

  const toggleService = (svc: ServiceType) => {
    setSelectedServiceIds((prev) => {
      const exists = prev.includes(svc.id);
      const next = exists ? prev.filter((id) => id !== svc.id) : [...prev, svc.id];
      if (!exists && !problemSummary) {
        setProblemSummary(svc.service_name);
      }
      return next;
    });
  };

  const handlePhotoAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setPhotoFiles((prev) => [...prev, ...files].slice(0, 4));
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
        showToast('Current coordinates pinned!', 'success');
      },
      () => {
        showToast('Unable to retrieve location. You can enter your address manually.', 'info');
      }
    );
  };

  const canProceed = () => {
    if (step === 1) return brand.trim().length > 0 && model.trim().length > 0;
    if (step === 2) return problemSummary.trim().length >= 3 && problemDescription.trim().length >= 5;
    if (step === 3) return contactName.trim().length >= 2 && contactEmail.trim().length >= 5;
    if (step === 4) return Boolean(serviceMethod);
    if (step === 5) return city.trim().length > 0 && province.trim().length > 0;
    if (step === 6) return confirmed;
    return true;
  };

  const handleSubmit = async () => {
    if (!user) {
      showToast('Please sign in to submit your repair request.', 'info');
      navigate('/login');
      return;
    }

    setSubmitting(true);
    try {
      const ticket = await createRepairRequest({
        customerId: user.id,
        deviceCategory,
        brand,
        model,
        serialNumber,
        selectedServices,
        problemSummary,
        problemDescription,
        contactName,
        contactPhone,
        contactEmail,
        preferredDate,
        serviceMethod,
        additionalInstructions,
        streetAddress,
        barangay,
        city,
        province,
        landmark,
        latitude,
        longitude,
        photoFiles,
      });

      setCreatedNumber(ticket.request_number);
      showToast(`Repair request #${ticket.request_number} submitted!`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Success Confirmation View
  if (createdNumber) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="ayos-card p-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="eyebrow-label">REQUEST CONFIRMED</p>
          <h1 className="mt-2 font-display-heading text-3xl uppercase text-brand-charcoal">
            #{createdNumber}
          </h1>
          <p className="mt-3 text-sm text-brand-muted max-w-md mx-auto">
            Your repair request for{' '}
            <strong className="text-brand-charcoal">
              {brand} {model}
            </strong>{' '}
            has been logged and is now pending admin review.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={`/track?id=${createdNumber}`} className="ayos-btn-primary">
              Track This Repair
            </Link>
            <Link to="/customer/dashboard" className="ayos-btn-dark">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header & 6-Step Segmented Orange Progress Bar */}
      <div className="mb-8">
        <p className="eyebrow-label">STEP {step} OF 6</p>
        <h1 className="mt-1.5 font-display-heading text-3xl sm:text-4xl uppercase text-brand-charcoal">
          {step === 1 && 'TELL US ABOUT YOUR DEVICE'}
          {step === 2 && "TELL US WHAT'S WRONG"}
          {step === 3 && 'YOUR CONTACT DETAILS'}
          {step === 4 && 'SERVICE PREFERENCES'}
          {step === 5 && 'WHERE SHOULD WE FIND YOU?'}
          {step === 6 && 'REVIEW & SUBMIT REQUEST'}
        </h1>

        <div className="mt-6 grid grid-cols-6 gap-2">
          {STEP_LABELS.map((label, idx) => {
            const sNum = idx + 1;
            const active = sNum <= step;
            return (
              <div key={label}>
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    active ? 'bg-brand-orange' : 'bg-brand-border'
                  }`}
                />
                <p
                  className={`mt-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider truncate ${
                    sNum === step ? 'text-brand-charcoal' : 'text-brand-muted'
                  }`}
                >
                  {sNum}. {label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {!user && (
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-brand-orange-soft/70 px-5 py-4">
          <div className="flex items-center gap-3 text-sm text-amber-950">
            <Lock className="h-4 w-4 text-brand-orange shrink-0" />
            <span>
              You can fill out the form now, and you&apos;ll need to{' '}
              <strong>sign in</strong> to submit your ticket to our database.
            </span>
          </div>
          <Link to="/login" className="ayos-btn-dark text-xs py-2 px-4 shrink-0">
            Sign In Now
          </Link>
        </div>
      )}

      {/* Main 2-Column Layout: Form Left + Dark Summary Card Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 ayos-card p-6 sm:p-8">
          {/* STEP 1: DEVICE */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Device Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {DEVICE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setDeviceCategory(cat);
                        setSelectedServiceIds([]);
                      }}
                      className={`rounded-xl border px-4 py-3 text-left text-xs font-semibold transition-all ${
                        deviceCategory === cat
                          ? 'border-brand-orange bg-brand-orange-soft text-brand-charcoal'
                          : 'border-brand-border bg-white text-brand-muted hover:border-brand-charcoal/30'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Brand *
                  </label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Apple, Samsung, Lenovo"
                    className="ayos-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Model *
                  </label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="e.g. iPhone 15 Pro, ThinkPad X1"
                    className="ayos-input"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Serial Number / IMEI (Optional)
                </label>
                <input
                  type="text"
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value)}
                  placeholder="Optional for warranty tracking"
                  className="ayos-input"
                />
              </div>
            </div>
          )}

          {/* STEP 2: PROBLEM */}
          {step === 2 && (
            <div className="space-y-5">
              {categoryServices.length > 0 && (
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Select Applicable {deviceCategory} Services (Optional)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {categoryServices.map((svc) => {
                      const checked = selectedServiceIds.includes(svc.id);
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => toggleService(svc)}
                          className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                            checked
                              ? 'border-brand-orange bg-brand-orange-soft/70'
                              : 'border-brand-border bg-white hover:border-brand-charcoal/30'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold text-brand-charcoal">
                              {svc.service_name}
                            </p>
                            <p className="text-[11px] text-brand-muted">
                              ₱{Number(svc.estimated_price).toLocaleString()} · {svc.repair_type}
                            </p>
                          </div>
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                              checked
                                ? 'border-brand-orange bg-brand-orange text-white'
                                : 'border-brand-border'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Issue Summary *
                </label>
                <input
                  type="text"
                  value={problemSummary}
                  onChange={(e) => setProblemSummary(e.target.value)}
                  placeholder="e.g. Cracked OLED screen and fast battery drain"
                  className="ayos-input"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Detailed Problem Description *
                </label>
                <textarea
                  rows={4}
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  placeholder="Describe when the problem started, any drop/liquid exposure, or error messages..."
                  className="ayos-input resize-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Upload Device Photos (Up to 4 images)
                </label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-border bg-brand-canvas/60 px-6 py-7 text-center hover:border-brand-orange transition-colors">
                  <Upload className="h-6 w-6 text-brand-orange mb-2" />
                  <span className="text-xs font-semibold text-brand-charcoal">
                    Click to attach photos of your device
                  </span>
                  <span className="text-[11px] text-brand-muted mt-0.5">
                    PNG, JPG up to 5MB each
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoAdd}
                    className="hidden"
                  />
                </label>

                {photoFiles.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {photoFiles.map((f, i) => (
                      <span
                        key={`${f.name}-${i}`}
                        className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-white px-3 py-1 text-xs"
                      >
                        {f.name}
                        <button
                          type="button"
                          onClick={() =>
                            setPhotoFiles((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          className="text-brand-muted hover:text-red-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: CUSTOMER */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Juan Dela Cruz"
                  className="ayos-input"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Contact Number *
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+63 912 345 6789"
                    className="ayos-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="juan@example.com"
                    className="ayos-input"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: PREFERENCES */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Service Method
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(['Drop-off', 'Technician Visit', 'Pickup & Delivery'] as ServiceMethod[]).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setServiceMethod(method)}
                        className={`rounded-xl border p-4 text-left transition-all ${
                          serviceMethod === method
                            ? 'border-brand-orange bg-brand-orange-soft text-brand-charcoal'
                            : 'border-brand-border bg-white text-brand-muted hover:border-brand-charcoal/30'
                        }`}
                      >
                        <p className="text-xs font-bold text-brand-charcoal">{method}</p>
                        <p className="mt-1 text-[11px] text-brand-muted">
                          {method === 'Drop-off' && 'Bring your device to our hub'}
                          {method === 'Technician Visit' && 'Specialist comes to your address'}
                          {method === 'Pickup & Delivery' && 'Courier pickup & return'}
                        </p>
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Preferred Repair Date
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="ayos-input"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Additional Instructions (Optional)
                </label>
                <textarea
                  rows={3}
                  value={additionalInstructions}
                  onChange={(e) => setAdditionalInstructions(e.target.value)}
                  placeholder="Preferred call time, gate code, data backup reminders..."
                  className="ayos-input resize-none"
                />
              </div>
            </div>
          )}

          {/* STEP 5: LOCATION */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-canvas p-4 border border-brand-border">
                <div className="flex items-center gap-2.5 text-xs text-brand-charcoal">
                  <MapPin className="h-4 w-4 text-brand-orange" />
                  <span>
                    Pinned coordinates:{' '}
                    <strong>
                      {latitude?.toFixed(4)}, {longitude?.toFixed(4)}
                    </strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={useCurrentLocation}
                  className="ayos-btn-outline text-xs py-1.5 px-3.5"
                >
                  <Crosshair className="h-3.5 w-3.5 text-brand-orange" />
                  Use my current location
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Street / House Number
                  </label>
                  <input
                    type="text"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="123 Rizal Street"
                    className="ayos-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Barangay
                  </label>
                  <input
                    type="text"
                    value={barangay}
                    onChange={(e) => setBarangay(e.target.value)}
                    placeholder="Barangay Central"
                    className="ayos-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    City / Municipality *
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mati City"
                    className="ayos-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                    Province *
                  </label>
                  <input
                    type="text"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    placeholder="Davao Oriental"
                    className="ayos-input"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Near City Hall / beside public plaza"
                  className="ayos-input"
                />
              </div>
            </div>
          )}

          {/* STEP 6: REVIEW & SUBMIT */}
          {step === 6 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl border border-brand-border bg-brand-canvas/60 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-brand-muted">
                    Device
                  </p>
                  <p className="mt-1 font-bold text-brand-charcoal">
                    {brand} {model}
                  </p>
                  <p className="text-xs text-brand-muted">{deviceCategory}</p>
                </div>
                <div className="rounded-xl border border-brand-border bg-brand-canvas/60 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-brand-muted">
                    Service Method &amp; Date
                  </p>
                  <p className="mt-1 font-bold text-brand-charcoal">{serviceMethod}</p>
                  <p className="text-xs text-brand-muted">
                    {preferredDate || 'Earliest available slot'}
                  </p>
                </div>
                <div className="rounded-xl border border-brand-border bg-brand-canvas/60 p-4 sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-brand-muted">
                    Reported Problem
                  </p>
                  <p className="mt-1 font-bold text-brand-charcoal">{problemSummary}</p>
                  <p className="mt-1 text-xs text-brand-muted">{problemDescription}</p>
                </div>
                <div className="rounded-xl border border-brand-border bg-brand-canvas/60 p-4 sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-brand-muted">
                    Customer &amp; Location
                  </p>
                  <p className="mt-1 font-semibold text-brand-charcoal">
                    {contactName} · {contactPhone || contactEmail}
                  </p>
                  <p className="text-xs text-brand-muted">
                    {[streetAddress, barangay, city, province].filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>

              <label className="flex items-start gap-3 rounded-xl border border-brand-border p-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-brand-orange"
                />
                <span className="text-xs text-brand-muted leading-relaxed">
                  I confirm that the device and contact information above is accurate and I authorize
                  AYOSMATI technicians to perform diagnostics on my device.
                </span>
              </label>
            </div>
          )}

          {/* Wizard Navigation Buttons */}
          <div className="mt-8 flex items-center justify-between border-t border-brand-border pt-6">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="ayos-btn-outline text-xs"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            {step < 6 ? (
              <button
                type="button"
                disabled={!canProceed()}
                onClick={() => setStep((s) => Math.min(6, s + 1))}
                className="ayos-btn-primary text-xs"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canProceed() || submitting}
                onClick={handleSubmit}
                className="ayos-btn-primary text-xs"
              >
                {submitting ? 'Submitting Request...' : 'Submit Repair Request'}
                <Check className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right Dark Summary Card ("YOUR REQUEST") */}
        <aside className="lg:col-span-4 rounded-3xl bg-brand-charcoal p-7 text-white sticky top-24">
          <p className="eyebrow-label">LIVE SUMMARY</p>
          <h2 className="mt-1 font-display-heading text-xl uppercase text-white">YOUR REQUEST</h2>

          <div className="mt-6 space-y-4 text-sm border-t border-white/10 pt-5">
            <div className="flex justify-between gap-2">
              <span className="text-neutral-400">Category</span>
              <span className="font-semibold text-white">{deviceCategory}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-neutral-400">Device</span>
              <span className="font-semibold text-white text-right">
                {brand || model ? `${brand} ${model}`.trim() : 'Not entered yet'}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-neutral-400">Service Method</span>
              <span className="font-semibold text-white">{serviceMethod}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-neutral-400">Preferred Date</span>
              <span className="font-semibold text-white">{preferredDate || 'Flexible'}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-neutral-400">Photos</span>
              <span className="font-semibold text-white">{photoFiles.length} attached</span>
            </div>
          </div>

          {selectedServices.length > 0 && (
            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-400 mb-3">
                Selected Services
              </p>
              <ul className="space-y-2 text-xs">
                {selectedServices.map((s) => (
                  <li key={s.id} className="flex justify-between text-neutral-200">
                    <span>{s.service_name}</span>
                    <span className="font-semibold">
                      ₱{Number(s.estimated_price).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between border-t border-white/10 pt-3 text-sm font-bold">
                <span>Est. Baseline</span>
                <span className="text-brand-orange">₱{totalEstimate.toLocaleString()}</span>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
