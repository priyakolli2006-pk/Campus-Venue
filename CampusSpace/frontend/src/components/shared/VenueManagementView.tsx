import React, { useState } from 'react';
import { Plus, Wrench } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { VenueStatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/Button';
import type { VenueCategory } from '@/types';

export const VenueManagementView: React.FC = () => {
  const { currentUser } = useAuth();
  const { venues, departments, addVenue, updateVenue } = useCampusData();
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<VenueCategory>('Seminar Hall');
  const [building, setBuilding] = useState('');
  const [floor, setFloor] = useState('1st Floor');
  const [capacity, setCapacity] = useState(60);
  const [deptOwner, setDeptOwner] = useState(departments[0]?.name || '');
  const [equipmentStr, setEquipmentStr] = useState('4K Projector, Wireless Mic');

  const categoryImageMap: Record<VenueCategory, string> = {
    'Seminar Hall': '/campus/venues/seminar-hall.webp',
    Auditorium: '/campus/venues/auditorium.webp',
    'Conference Room': '/campus/venues/conference-room.webp',
    'Meeting Room': '/campus/venues/meeting-hall.webp',
    Laboratory: '/campus/venues/computer-lab.webp',
    'Sports Facility': '/campus/venues/sports-room.webp',
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !building.trim()) return;
    addVenue(
      {
        code: `VEN-${Math.floor(100 + Math.random() * 900)}`,
        name: name.trim(),
        category,
        building: building.trim(),
        floor,
        location: `${building.trim()}, ${floor}`,
        capacity,
        status: 'Available',
        operatingHours: '08:00 – 20:00',
        facilities: ['Air Conditioning', 'Campus Wi-Fi'],
        equipment: equipmentStr.split(',').map((s) => s.trim()).filter(Boolean),
        rules: ['Standard campus venue usage guidelines apply.'],
        departmentOwner: deptOwner,
        imageUrl: categoryImageMap[category],
      },
      currentUser?.fullName || 'Admin',
      currentUser?.role || 'admin'
    );
    setName('');
    setBuilding('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#183A37]">Venue Management</h1>
          <p className="text-[14px] text-[#64746B] mt-1">
            Add venues, adjust capacities, and toggle maintenance blocks.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={() => setShowAdd((s) => !s)}>
          <Plus className="w-4 h-4 text-[#D8C3A5]" />
          <span>{showAdd ? 'Cancel' : 'Add Venue'}</span>
        </Button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-5 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Venue Name *"
            className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            required
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as VenueCategory)}
            className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[14px] bg-[#FFFEFB]"
          >
            {['Seminar Hall', 'Auditorium', 'Conference Room', 'Meeting Room', 'Laboratory', 'Sports Facility'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="text"
            value={building}
            onChange={(e) => setBuilding(e.target.value)}
            placeholder="Building / Block *"
            className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
            required
          />
          <input
            type="text"
            value={floor}
            onChange={(e) => setFloor(e.target.value)}
            placeholder="Floor"
            className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          />
          <input
            type="number"
            min={5}
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
            placeholder="Capacity"
            className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          />
          <select
            value={deptOwner}
            onChange={(e) => setDeptOwner(e.target.value)}
            className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[14px] bg-[#FFFEFB]"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>
          <input
            type="text"
            value={equipmentStr}
            onChange={(e) => setEquipmentStr(e.target.value)}
            placeholder="Equipment (comma-separated)"
            className="md:col-span-2 h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          />
          <Button type="submit" variant="primary" size="md">
            Save Venue
          </Button>
        </form>
      )}

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[12px] uppercase tracking-wider">
              <th className="py-3 px-4">Venue</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Location</th>
              <th className="py-3 px-4">Capacity</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {venues.map((v) => (
              <tr key={v.id} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 font-semibold text-[#183A37]">{v.name}</td>
                <td className="py-3 px-4 text-[#64746B]">{v.category}</td>
                <td className="py-3 px-4 text-[#64746B]">{v.building} · {v.floor}</td>
                <td className="py-3 px-4 font-medium text-[#183A37]">{v.capacity}</td>
                <td className="py-3 px-4"><VenueStatusBadge status={v.status} /></td>
                <td className="py-3 px-4 text-right">
                  {v.status === 'Maintenance' ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        updateVenue(
                          v.id,
                          { status: 'Available', maintenanceNote: undefined },
                          currentUser?.fullName || 'Admin',
                          currentUser?.role || 'admin'
                        )
                      }
                    >
                      Restore Availability
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        updateVenue(
                          v.id,
                          {
                            status: 'Maintenance',
                            maintenanceNote: 'Blocked by administration for scheduled maintenance.',
                          },
                          currentUser?.fullName || 'Admin',
                          currentUser?.role || 'admin'
                        )
                      }
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Block Maintenance</span>
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
