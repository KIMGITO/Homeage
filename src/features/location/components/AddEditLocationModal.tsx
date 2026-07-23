import React, { useState, useEffect } from 'react';
import { DeliveryLocation, ZoneType } from '../types/location';
import { useLocationStore } from '../stores/locationStore';
import { MapPin, X, Plus, CheckCircle2 } from 'lucide-react';
import { CustomSelect, CustomSelectOption } from '../../../components/common/CustomSelect';
import { AppInput, AppCurrencyInput, AppTextArea } from '../../../components/inputs';

interface AddEditLocationModalProps {
  location?: DeliveryLocation | null;
  isOpen: boolean;
  onClose: () => void;
}

export const AddEditLocationModal: React.FC<AddEditLocationModalProps> = ({
  location,
  isOpen,
  onClose,
}) => {
  const { createLocation, updateLocation } = useLocationStore();

  const [name, setName] = useState('');
  const [aliasInput, setAliasInput] = useState('');
  const [aliases, setAliases] = useState<string[]>([]);
  const [area, setArea] = useState('');
  const [region, setRegion] = useState('Nairobi');
  const [isCbd, setIsCbd] = useState(false);
  const [zone, setZone] = useState<ZoneType>('NEAR_SUBURB');
  const [standardPrice, setStandardPrice] = useState<number>(300);
  const [description, setDescription] = useState('');
  const [landmark, setLandmark] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (location) {
      setName(location.name);
      setAliases(location.aliases || []);
      setArea(location.area);
      setRegion(location.region);
      setIsCbd(location.isCbd);
      setZone(location.zone);
      setStandardPrice(location.standardPrice);
      setDescription(location.description);
      setLandmark(location.landmark || '');
      setIsActive(location.isActive);
    } else {
      setName('');
      setAliases([]);
      setAliasInput('');
      setArea('');
      setRegion('Nairobi');
      setIsCbd(false);
      setZone('NEAR_SUBURB');
      setStandardPrice(300);
      setDescription('');
      setLandmark('');
      setIsActive(true);
    }
  }, [location, isOpen]);

  if (!isOpen) return null;

  const handleAddAlias = () => {
    if (aliasInput.trim() && !aliases.includes(aliasInput.trim())) {
      setAliases([...aliases, aliasInput.trim()]);
      setAliasInput('');
    }
  };

  const handleRemoveAlias = (aliasToRemove: string) => {
    setAliases(aliases.filter((a) => a !== aliasToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !area.trim()) return;

    if (location) {
      updateLocation(location.id, {
        location_name: name.trim(),
        price: Number(standardPrice),
        is_cbd: isCbd,
        is_active: isActive,
      });
    } else {
      createLocation({
        location_name: name.trim(),
        price: Number(standardPrice),
        is_cbd: isCbd,
      });
    }
    onClose();
  };

  const zoneOptions: CustomSelectOption<ZoneType>[] = [
    { value: 'CBD', label: 'Central Business District (CBD)' },
    { value: 'CBD_EXTENSION', label: 'CBD Extension / Fringe' },
    { value: 'NEAR_SUBURB', label: 'Near Suburb' },
    { value: 'OUTER_SUBURB', label: 'Outer Suburb' },
    { value: 'METRO', label: 'Metropolitan Zone (Greater Nairobi)' },
  ];

  const regionOptions: CustomSelectOption<string>[] = [
    { value: 'Nairobi', label: 'Nairobi County' },
    { value: 'Kiambu / Metro', label: 'Kiambu / Metro' },
    { value: 'Machakos / Metro', label: 'Machakos / Metro' },
    { value: 'Kajiado / Metro', label: 'Kajiado / Metro' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl bg-[var(--bg-card)] border border-[var(--border-main)] shadow-2xl p-6 space-y-5 animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-main)] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] flex items-center justify-center font-bold">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[var(--text-main)]">
                {location ? 'Edit Delivery Location' : 'Add New Delivery Location'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">Configure standard pricing and geographical attributes</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-[var(--bg-card-hover)] text-[var(--text-muted)]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Location Name & Area */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <AppInput
              label="Location Name"
              required
              placeholder="e.g. Westlands"
              value={name}
              onChange={(e) => setName(e.target.value)}
              variant="outlined"
            />

            <AppInput
              label="Area / Sub-Locality"
              required
              placeholder="e.g. Sarit / Westgate"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              variant="outlined"
            />
          </div>

          {/* Aliases / Alternative Search Terms */}
          <div>
            <div className="flex items-end gap-2 mb-2">
              <div className="flex-1">
                <AppInput
                  label="Alternative Names / Aliases"
                  placeholder="Type alternative name and click Add"
                  value={aliasInput}
                  onChange={(e) => setAliasInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddAlias();
                    }
                  }}
                  variant="outlined"
                />
              </div>
              <button
                type="button"
                onClick={handleAddAlias}
                className="px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] text-white font-extrabold text-xs flex items-center gap-1 hover:brightness-110 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            {aliases.length > 0 && (
              <div className="flex flex-wrap gap-1.5 p-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-main)]">
                {aliases.map((alias) => (
                  <span
                    key={alias}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-200 dark:bg-slate-800 text-[11px] font-bold text-[var(--text-main)]"
                  >
                    {alias}
                    <button
                      type="button"
                      onClick={() => handleRemoveAlias(alias)}
                      className="text-[var(--text-muted)] hover:text-rose-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Region & Zone Dropdowns using CustomSelect */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <CustomSelect<string>
              label="Region / County"
              options={regionOptions}
              value={region}
              onChange={(val) => setRegion(val)}
              isSearchable={false}
            />

            <CustomSelect<ZoneType>
              label="Zone Classification"
              options={zoneOptions}
              value={zone}
              onChange={(val) => setZone(val)}
              isSearchable={false}
            />
          </div>

          {/* Price, CBD, Landmark */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <AppCurrencyInput
              label="Standard Price (KES)"
              required
              min={0}
              step={10}
              value={standardPrice}
              onChange={(e) => setStandardPrice(Number(e.target.value))}
              variant="outlined"
            />

            <AppInput
              label="Landmark (Optional)"
              placeholder="e.g. Sarit Centre"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              variant="outlined"
            />

            <div className="flex items-center gap-3 py-2.5 px-3 rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)]">
              <input
                type="checkbox"
                id="isCbdCheck"
                checked={isCbd}
                onChange={(e) => setIsCbd(e.target.checked)}
                className="w-4 h-4 rounded-md accent-[var(--brand-primary)]"
              />
              <label htmlFor="isCbdCheck" className="text-xs font-extrabold text-[var(--text-main)] cursor-pointer">
                CBD Location
              </label>
            </div>
          </div>

          {/* Description */}
          <AppTextArea
            label="Description / Delivery Notes"
            rows={2}
            placeholder="Provide context or landmark directions..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            variant="outlined"
          />

          {/* Active Status Checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isActiveCheck"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded-md accent-[var(--brand-primary)]"
            />
            <label htmlFor="isActiveCheck" className="text-xs font-bold text-[var(--text-main)] cursor-pointer">
              Active Location (Visible in Shops' pickup creation)
            </label>
          </div>

          {/* Form Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[var(--border-main)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl border border-[var(--border-main)] text-xs font-bold hover:bg-[var(--bg-card-hover)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-[var(--brand-primary)] text-white font-extrabold text-xs hover:brightness-110 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              {location ? 'Save Changes' : 'Create Location'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
