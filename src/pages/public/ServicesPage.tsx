import React, { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ArrowRight, Wrench, Clock } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { DEVICE_CATEGORIES, type DeviceCategory, type ServiceType } from '../../types/database';

const FALLBACK_SERVICES: ServiceType[] = [
  { id: '1', service_name: 'Screen Replacement', device_category: 'Smartphone', repair_type: 'Hardware', description: 'Cracked or unresponsive OLED/LCD display replacement.', estimated_price: 2500, estimated_duration: '2-4 hours', is_active: true, created_at: '', updated_at: '' },
  { id: '2', service_name: 'Battery Replacement', device_category: 'Smartphone', repair_type: 'Hardware', description: 'Replace degraded or swollen batteries for all-day life.', estimated_price: 1200, estimated_duration: '1-2 hours', is_active: true, created_at: '', updated_at: '' },
  { id: '3', service_name: 'Charging Port Repair', device_category: 'Smartphone', repair_type: 'Hardware', description: 'Fix loose USB-C/Lightning ports and charging board issues.', estimated_price: 950, estimated_duration: '2-3 hours', is_active: true, created_at: '', updated_at: '' },
  { id: '4', service_name: 'Laptop Screen Replacement', device_category: 'Laptop', repair_type: 'Hardware', description: 'Replace flickering or cracked IPS/LED laptop displays.', estimated_price: 4500, estimated_duration: '1-2 business days', is_active: true, created_at: '', updated_at: '' },
  { id: '5', service_name: 'Thermal Cleaning & Repaste', device_category: 'Laptop', repair_type: 'Maintenance', description: 'Deep fan cleaning and thermal paste application.', estimated_price: 900, estimated_duration: '2-3 hours', is_active: true, created_at: '', updated_at: '' },
  { id: '6', service_name: 'Power Supply Replacement', device_category: 'Desktop', repair_type: 'Hardware', description: 'Diagnose power failures and install tested PSUs.', estimated_price: 1100, estimated_duration: '2-3 hours', is_active: true, created_at: '', updated_at: '' },
  { id: '7', service_name: 'Tablet Digitizer & Glass Repair', device_category: 'Tablet', repair_type: 'Hardware', description: 'Precision touch digitizer and glass replacement.', estimated_price: 3200, estimated_duration: '1-2 business days', is_active: true, created_at: '', updated_at: '' },
  { id: '8', service_name: 'Printhead Cleaning & Alignment', device_category: 'Printer', repair_type: 'Maintenance', description: 'Clear clogged nozzles and calibrate color alignment.', estimated_price: 800, estimated_duration: '2-4 hours', is_active: true, created_at: '', updated_at: '' },
  { id: '9', service_name: 'Game Console HDMI Repair', device_category: 'Other Electronics', repair_type: 'Hardware', description: 'HDMI port micro-soldering and thermal servicing.', estimated_price: 2400, estimated_duration: '1-3 business days', is_active: true, created_at: '', updated_at: '' },
];

export const ServicesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = (searchParams.get('category') as DeviceCategory) || 'Smartphone';
  const [selectedCategory, setSelectedCategory] = useState<DeviceCategory>(
    DEVICE_CATEGORIES.includes(initialCat) ? initialCat : 'Smartphone'
  );
  const [search, setSearch] = useState('');
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      if (!isSupabaseConfigured) {
        setServices(FALLBACK_SERVICES);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('service_types')
        .select('*')
        .eq('is_active', true)
        .order('service_name');

      if (!error && data && data.length > 0) {
        setServices(data as ServiceType[]);
      } else {
        setServices(FALLBACK_SERVICES);
      }
      setLoading(false);
    };

    fetchServices();
  }, []);

  const handleCategoryChange = (cat: DeviceCategory) => {
    setSelectedCategory(cat);
    setSearchParams({ category: cat });
  };

  const filtered = useMemo(() => {
    return services.filter((s) => {
      const matchesCat = s.device_category === selectedCategory;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.service_name.toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q) ||
        s.repair_type.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [services, selectedCategory, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="max-w-2xl">
        <p className="eyebrow-label">SERVICE CATALOG</p>
        <h1 className="mt-2 font-display-heading text-4xl sm:text-5xl uppercase text-brand-charcoal">
          REPAIR SERVICES
        </h1>
        <p className="mt-3 text-base text-brand-muted">
          Browse supported device categories and common repair issues. All prices are transparent
          baseline estimates in Philippine Pesos (₱).
        </p>
      </div>

      {/* Search & Category Filter Pills */}
      <div className="mt-8 space-y-4">
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${selectedCategory.toLowerCase()} repairs...`}
            className="ayos-input pl-11"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {DEVICE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-brand-charcoal text-white'
                  : 'bg-white border border-brand-border text-brand-charcoal hover:border-brand-orange'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Category White Card */}
      <div className="mt-8 ayos-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
          <div>
            <p className="eyebrow-label">SELECTED CATEGORY</p>
            <h2 className="mt-1 font-display-heading text-2xl uppercase text-brand-charcoal">
              {selectedCategory} Repairs
            </h2>
          </div>
          <Link
            to={`/request-repair?category=${encodeURIComponent(selectedCategory)}`}
            className="ayos-btn-primary text-xs"
          >
            Request a Repair
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-36 animate-pulse rounded-2xl bg-brand-canvas" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-brand-muted">
            No matching services found for &ldquo;{search}&rdquo; in {selectedCategory}.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-6">
            {filtered.map((svc) => (
              <div
                key={svc.id}
                className="flex flex-col justify-between rounded-2xl border border-brand-border bg-brand-canvas/50 p-5 hover:border-brand-orange/60 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white border border-brand-border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                      <Wrench className="h-3 w-3 text-brand-orange" />
                      {svc.repair_type}
                    </span>
                    <span className="font-display-heading text-sm text-brand-charcoal">
                      ₱{Number(svc.estimated_price).toLocaleString()}
                    </span>
                  </div>
                  <h3 className="font-display-heading text-base text-brand-charcoal">
                    {svc.service_name}
                  </h3>
                  <p className="mt-1.5 text-xs text-brand-muted leading-relaxed">
                    {svc.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-brand-border/70 pt-3 text-xs text-brand-muted">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {svc.estimated_duration || '1-2 days'}
                  </span>
                  <Link
                    to={`/request-repair?category=${encodeURIComponent(svc.device_category)}&service=${encodeURIComponent(svc.id)}`}
                    className="font-semibold text-brand-orange hover:underline"
                  >
                    Book →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Orange CTA Banner */}
      <div className="mt-14 rounded-3xl bg-brand-orange px-8 py-12 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/80">
            CUSTOM DIAGNOSTICS
          </p>
          <h2 className="mt-1.5 font-display-heading text-2xl sm:text-3xl uppercase">
            DON&apos;T SEE YOUR ISSUE? TELL US ABOUT IT.
          </h2>
        </div>
        <Link to="/request-repair" className="ayos-btn-dark shrink-0">
          Describe Your Problem
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};
