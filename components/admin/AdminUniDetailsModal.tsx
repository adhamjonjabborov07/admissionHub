'use client';

import * as React from 'react';
import type { UniversitySummary } from '@/lib/types';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';

export function AdminUniDetailsModal({
  university,
  onClose,
  onSaved,
}: {
  university: UniversitySummary | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [saving, setSaving] = React.useState(false);

  const [housingAvailable, setHousingAvailable] = React.useState<string>('');
  const [housingCostNote, setHousingCostNote] = React.useState('');
  const [housingAcademicYear, setHousingAcademicYear] = React.useState('');
  const [housingUrl, setHousingUrl] = React.useState('');
  const [diningNote, setDiningNote] = React.useState('');
  const [clubsCount, setClubsCount] = React.useState('');
  const [sportsFacilities, setSportsFacilities] = React.useState('');
  const [cityClimateSummary, setCityClimateSummary] = React.useState('');
  const [safetySupportServices, setSafetySupportServices] = React.useState('');
  const [monthlyLivingCostNote, setMonthlyLivingCostNote] = React.useState('');
  const [campusSourceUrl, setCampusSourceUrl] = React.useState('');

  const [address, setAddress] = React.useState('');
  const [latitude, setLatitude] = React.useState('');
  const [longitude, setLongitude] = React.useState('');
  const [nearestAirport, setNearestAirport] = React.useState('');
  const [gettingThereNotes, setGettingThereNotes] = React.useState('');
  const [campusType, setCampusType] = React.useState('');

  React.useEffect(() => {
    if (!university) return;
    const c = university.campusLife;
    setHousingAvailable(
      c?.housingAvailable == null ? '' : c.housingAvailable ? 'true' : 'false'
    );
    setHousingCostNote(c?.housingCostNote ?? '');
    setHousingAcademicYear(c?.housingAcademicYear ?? '');
    setHousingUrl(c?.housingUrl ?? university.housingUrl ?? '');
    setDiningNote(c?.diningNote ?? '');
    setClubsCount(c?.clubsCount != null ? String(c.clubsCount) : '');
    setSportsFacilities(c?.sportsFacilities ?? '');
    setCityClimateSummary(c?.cityClimateSummary ?? '');
    setSafetySupportServices(c?.safetySupportServices ?? '');
    setMonthlyLivingCostNote(c?.monthlyLivingCostNote ?? '');
    setCampusSourceUrl(c?.sourceUrl ?? university.sourceUrl ?? '');

    const l = university.location;
    setAddress(l?.address ?? university.contactAddress ?? '');
    setLatitude(l?.latitude != null ? String(l.latitude) : '');
    setLongitude(l?.longitude != null ? String(l.longitude) : '');
    setNearestAirport(l?.nearestAirport ?? '');
    setGettingThereNotes(l?.gettingThereNotes ?? '');
    setCampusType(l?.campusType ?? '');
  }, [university]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!university) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/universities/${university.id}/details`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campusLife: {
            housingAvailable:
              housingAvailable === '' ? null : housingAvailable === 'true',
            housingCostNote: housingCostNote.trim() || null,
            housingAcademicYear: housingAcademicYear.trim() || null,
            housingUrl: housingUrl.trim() || null,
            diningNote: diningNote.trim() || null,
            clubsCount: clubsCount ? Number(clubsCount) : null,
            sportsFacilities: sportsFacilities.trim() || null,
            cityClimateSummary: cityClimateSummary.trim() || null,
            safetySupportServices: safetySupportServices.trim() || null,
            monthlyLivingCostNote: monthlyLivingCostNote.trim() || null,
            sourceUrl: campusSourceUrl.trim() || null,
          },
          location: {
            address: address.trim() || null,
            city: university.city,
            country: university.country,
            latitude: latitude ? Number(latitude) : null,
            longitude: longitude ? Number(longitude) : null,
            nearestAirport: nearestAirport.trim() || null,
            gettingThereNotes: gettingThereNotes.trim() || null,
            campusType: campusType || null,
            sourceUrl: university.sourceUrl,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || 'Failed to save details', 'error');
        return;
      }
      toast('Campus life & location saved', 'success');
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={Boolean(university)}
      onClose={onClose}
      title={`Campus Life & Location: ${university?.nameEn ?? ''}`}
      className="max-w-2xl"
    >
      <form onSubmit={handleSave} className="space-y-4 text-xs">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="font-semibold">Housing Available (1st-year intl)</label>
            <Select value={housingAvailable} onChange={(e) => setHousingAvailable(e.target.value)}>
              <option value="">Unknown / Null</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </Select>
          </div>
          <div>
            <label className="font-semibold">Housing Cost Note</label>
            <Input value={housingCostNote} onChange={(e) => setHousingCostNote(e.target.value)} />
          </div>
          <div>
            <label className="font-semibold">Housing Academic Year</label>
            <Input
              value={housingAcademicYear}
              onChange={(e) => setHousingAcademicYear(e.target.value)}
              placeholder="2025/2026"
            />
          </div>
          <div>
            <label className="font-semibold">Housing Official URL</label>
            <Input type="url" value={housingUrl} onChange={(e) => setHousingUrl(e.target.value)} />
          </div>
          <div>
            <label className="font-semibold">Clubs Count (only if published)</label>
            <Input type="number" min={0} value={clubsCount} onChange={(e) => setClubsCount(e.target.value)} />
          </div>
          <div>
            <label className="font-semibold">Monthly Cost of Living (Official)</label>
            <Input
              value={monthlyLivingCostNote}
              onChange={(e) => setMonthlyLivingCostNote(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="font-semibold">Dining Note</label>
            <Textarea rows={2} value={diningNote} onChange={(e) => setDiningNote(e.target.value)} />
          </div>
          <div>
            <label className="font-semibold">Sports &amp; Facilities</label>
            <Textarea
              rows={2}
              value={sportsFacilities}
              onChange={(e) => setSportsFacilities(e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold">City Climate Summary</label>
            <Textarea
              rows={2}
              value={cityClimateSummary}
              onChange={(e) => setCityClimateSummary(e.target.value)}
            />
          </div>
          <div>
            <label className="font-semibold">Safety &amp; Support Services</label>
            <Textarea
              rows={2}
              value={safetySupportServices}
              onChange={(e) => setSafetySupportServices(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="font-semibold">Campus Life Source URL</label>
          <Input type="url" value={campusSourceUrl} onChange={(e) => setCampusSourceUrl(e.target.value)} />
        </div>

        <div className="border-t border-border pt-3">
          <p className="mb-2 font-display text-sm font-bold">Location &amp; Coordinates</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="font-semibold">Latitude</label>
              <Input value={latitude} onChange={(e) => setLatitude(e.target.value)} />
            </div>
            <div>
              <label className="font-semibold">Longitude</label>
              <Input value={longitude} onChange={(e) => setLongitude(e.target.value)} />
            </div>
            <div>
              <label className="font-semibold">Campus Type</label>
              <Select value={campusType} onChange={(e) => setCampusType(e.target.value)}>
                <option value="">Unspecified</option>
                <option value="URBAN">URBAN</option>
                <option value="SUBURBAN">SUBURBAN</option>
                <option value="RURAL">RURAL</option>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <label className="font-semibold">Official Campus Address</label>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div>
              <label className="font-semibold">Nearest Airport</label>
              <Input value={nearestAirport} onChange={(e) => setNearestAirport(e.target.value)} />
            </div>
          </div>
          <div className="mt-3">
            <label className="font-semibold">Getting There Notes (Official transit/shuttle)</label>
            <Textarea
              rows={2}
              value={gettingThereNotes}
              onChange={(e) => setGettingThereNotes(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Campus & Location'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
