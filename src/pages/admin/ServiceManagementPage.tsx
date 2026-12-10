import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { fetchAllServices, logSystemActivity } from '../../services/adminService';
import { supabase } from '../../lib/supabase';
import {
  DEVICE_CATEGORIES,
  type DeviceCategory,
  type RepairType,
  type ServiceType,
} from '../../types/database';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../components/common/Toast';

export const ServiceManagementPage: React.FC = () => {
  const { showToast } = useToast();
  const [services, setServices] = useState<ServiceType[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<DeviceCategory>('Smartphone');
  const [loading, setLoading] = useState(true);

  // Add / Quick Edit form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [repairType, setRepairType] = useState<RepairType>('Hardware');
  const [estimatedPrice, setEstimatedPrice] = useState('1000');
  const [estimatedDuration, setEstimatedDuration] = useState('1-2 business days');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchAllServices();
      setServices(data);
    } catch {
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const categoryServices = services.filter((s) => s.device_category === selectedCategory);

  const resetForm = () => {
    setEditingId(null);
    setServiceName('');
    setRepairType('Hardware');
    setEstimatedPrice('1000');
    setEstimatedDuration('1-2 business days');
    setDescription('');
  };

  const startEdit = (svc: ServiceType) => {
    setEditingId(svc.id);
    setServiceName(svc.service_name);
    setRepairType(svc.repair_type);
    setEstimatedPrice(String(svc.estimated_price));
    setEstimatedDuration(svc.estimated_duration || '1-2 business days');
    setDescription(svc.description || '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      service_name: serviceName.trim(),
      device_category: selectedCategory,
      repair_type: repairType,
      estimated_price: Number(estimatedPrice) || 0,
      estimated_duration: estimatedDuration.trim() || '1-2 business days',
      description: description.trim() || null,
    };

    const { error } = editingId
      ? await supabase.from('service_types').update(payload).eq('id', editingId)
      : await supabase.from('service_types').insert({ ...payload, is_active: true });

    setSaving(false);
    if (error) {
      showToast(error.message, 'error');
      return;
    }

    showToast(editingId ? 'Service updated!' : 'New service added!', 'success');
    await logSystemActivity({
      action: editingId ? 'SERVICE_UPDATED' : 'SERVICE_CREATED',
      entityType: 'service',
      entityId: editingId || serviceName.trim(),
      description: `${editingId ? 'Updated' : 'Added'} service "${serviceName.trim()}" (${selectedCategory}) — ₱${Number(estimatedPrice).toLocaleString()}.`,
      severity: 'success',
    });
    resetForm();
    await load();
  };

  const toggleActive = async (svc: ServiceType) => {
    const { error } = await supabase
      .from('service_types')
      .update({ is_active: !svc.is_active })
      .eq('id', svc.id);

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    setServices((prev) =>
      prev.map((s) => (s.id === svc.id ? { ...s, is_active: !s.is_active } : s))
    );
  };

  const handleDelete = async (svc: ServiceType) => {
    const { error } = await supabase.from('service_types').delete().eq('id', svc.id);
    if (error) {
      showToast('Cannot delete a service already linked to existing tickets. Disable it instead.', 'error');
      return;
    }
    showToast('Service removed.', 'info');
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow-label">CATALOG</p>
          <h1 className="mt-1 font-display-heading text-3xl uppercase text-brand-charcoal">
            SERVICE MANAGEMENT
          </h1>
        </div>
        {editingId && (
          <button onClick={resetForm} className="ayos-btn-outline text-xs self-start">
            <Plus className="h-4 w-4" />
            New Service Mode
          </button>
        )}
      </div>

      {/* Horizontal Selectable Device Category Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {DEVICE_CATEGORIES.map((cat) => {
          const count = services.filter((s) => s.device_category === cat).length;
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                resetForm();
              }}
              className={`rounded-2xl border p-4 text-left transition-all ${
                active
                  ? 'border-brand-orange bg-brand-charcoal text-white shadow-card'
                  : 'border-brand-border bg-white text-brand-charcoal hover:border-brand-orange/60'
              }`}
            >
              <p
                className={`text-[10px] font-bold uppercase tracking-widest ${
                  active ? 'text-brand-orange' : 'text-brand-muted'
                }`}
              >
                {count} services
              </p>
              <p className="mt-1 font-display-heading text-sm truncate">{cat}</p>
            </button>
          );
        })}
      </div>

      {/* Selected Category Services Table */}
      <div className="ayos-card overflow-hidden">
        <div className="border-b border-brand-border px-6 py-4 flex items-center justify-between">
          <h2 className="font-display-heading text-base uppercase text-brand-charcoal">
            {selectedCategory} Repair Services
          </h2>
          <span className="text-xs font-semibold text-brand-muted">
            {categoryServices.length} items
          </span>
        </div>

        {loading ? (
          <div className="h-44 animate-pulse bg-brand-canvas" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-canvas/80 border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-5 py-3">Service Name</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Est. Cost (₱)</th>
                  <th className="px-5 py-3">Available</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {categoryServices.map((svc) => (
                  <tr key={svc.id} className="hover:bg-brand-canvas/50">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-brand-charcoal">{svc.service_name}</p>
                      <p className="text-xs text-brand-muted truncate max-w-xs">
                        {svc.description}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-brand-muted">{svc.repair_type}</td>
                    <td className="px-5 py-3.5 font-bold text-brand-charcoal whitespace-nowrap">
                      ₱{Number(svc.estimated_price).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleActive(svc)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          svc.is_active ? 'bg-brand-orange' : 'bg-neutral-300'
                        }`}
                        aria-label="Toggle availability"
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            svc.is_active ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={svc.is_active ? 'Available' : 'Unavailable'} />
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-2">
                      <button
                        onClick={() => startEdit(svc)}
                        className="text-xs font-semibold text-brand-charcoal hover:text-brand-orange"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(svc)}
                        className="text-red-500 hover:text-red-700 inline-flex items-center"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {categoryServices.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-sm text-brand-muted">
                      No services in {selectedCategory} yet. Add one below.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bottom Quick Edit / Add Service Card */}
      <form onSubmit={handleSave} className="ayos-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="eyebrow-label">{editingId ? 'QUICK EDIT' : 'ADD NEW SERVICE'}</p>
            <h2 className="mt-0.5 font-display-heading text-lg uppercase text-brand-charcoal">
              {editingId ? `Editing Service (${selectedCategory})` : `Add to ${selectedCategory}`}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              Service Name *
            </label>
            <input
              type="text"
              required
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              placeholder="e.g. Screen Replacement"
              className="ayos-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              Repair Type
            </label>
            <select
              value={repairType}
              onChange={(e) => setRepairType(e.target.value as RepairType)}
              className="ayos-input"
            >
              <option value="Hardware">Hardware</option>
              <option value="Software">Software</option>
              <option value="Diagnostic">Diagnostic</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              Est. Cost (₱) *
            </label>
            <input
              type="number"
              min={0}
              required
              value={estimatedPrice}
              onChange={(e) => setEstimatedPrice(e.target.value)}
              className="ayos-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              Est. Duration
            </label>
            <input
              type="text"
              value={estimatedDuration}
              onChange={(e) => setEstimatedDuration(e.target.value)}
              placeholder="2-4 hours"
              className="ayos-input"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-semibold text-brand-muted">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short customer-facing description..."
              className="ayos-input"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="ayos-btn-primary text-xs">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : editingId ? 'Update Service' : 'Add Service'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="ayos-btn-outline text-xs">
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
