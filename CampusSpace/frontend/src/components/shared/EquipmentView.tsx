import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useCampusData } from '@/context/CampusDataContext';
import { Button } from '@/components/ui/Button';
import type { EquipmentItem } from '@/types';

export const EquipmentView: React.FC = () => {
  const { equipment, venues, addEquipment, updateEquipmentCondition } = useCampusData();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Projectors');
  const [venueId, setVenueId] = useState(venues[0]?.id || '');
  const [quantity, setQuantity] = useState(1);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const venue = venues.find((v) => v.id === venueId);
    if (!name.trim() || !venue) return;
    addEquipment({
      name: name.trim(),
      category,
      venueId: venue.id,
      venueName: venue.name,
      condition: 'Operational',
      quantity,
      lastChecked: new Date().toISOString().split('T')[0],
      maintenanceHistory: 'Initial inventory check passed.',
    });
    setName('');
  };

  const condBadge = (c: EquipmentItem['condition']) => {
    if (c === 'Operational') return 'bg-[#DCFCE7] text-[#16A34A]';
    if (c === 'Needs Service') return 'bg-[#FEF3C7] text-[#D97706]';
    return 'bg-[#FEE2E2] text-[#DC2626]';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">Equipment Management</h1>
        <p className="text-[14px] text-[#64746B] mt-1">
          Track projectors, audio rigs, displays, HVAC, and technical readiness per venue.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-4 grid grid-cols-1 md:grid-cols-6 gap-3"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Equipment Name *"
          className="md:col-span-2 h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
          required
        />
        <select
          value={venueId}
          onChange={(e) => setVenueId(e.target.value)}
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[14px] bg-[#FFFEFB]"
        >
          {venues.map((v) => (
            <option key={v.id} value={v.id}>{v.name}</option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] text-[14px] bg-[#FFFEFB]"
        >
          <option>Projectors</option>
          <option>Microphones</option>
          <option>Speakers</option>
          <option>Air Conditioners</option>
          <option>Lighting Systems</option>
          <option>Computers</option>
        </select>
        <input
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          aria-label="Quantity"
          className="h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
        />
        <Button type="submit" variant="primary" size="md">
          <Plus className="w-4 h-4 text-[#D8C3A5]" />
          <span>Add Item</span>
        </Button>
      </form>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] overflow-x-auto">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead>
            <tr className="border-b border-[#E2E5DC] bg-[#E8EDE4] text-[#183A37] text-[12px] uppercase tracking-wider">
              <th className="py-3 px-4">Equipment</th>
              <th className="py-3 px-4">Venue</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Qty</th>
              <th className="py-3 px-4">Condition</th>
              <th className="py-3 px-4 text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E5DC]">
            {equipment.map((eq) => (
              <tr key={eq.id} className="hover:bg-[#F8F5EF]/60">
                <td className="py-3 px-4 font-semibold text-[#183A37]">{eq.name}</td>
                <td className="py-3 px-4 text-[#64746B]">{eq.venueName}</td>
                <td className="py-3 px-4 text-[#64746B]">{eq.category}</td>
                <td className="py-3 px-4 text-[#183A37]">{eq.quantity}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded-[4px] text-[11.5px] font-semibold ${condBadge(eq.condition)}`}>
                    {eq.condition}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <select
                    value={eq.condition}
                    onChange={(e) =>
                      updateEquipmentCondition(eq.id, e.target.value as EquipmentItem['condition'])
                    }
                    className="h-8 px-2 rounded-[6px] border border-[#E2E5DC] text-[12.5px] bg-[#FFFEFB]"
                  >
                    <option value="Operational">Operational</option>
                    <option value="Needs Service">Needs Service</option>
                    <option value="Out of Order">Out of Order</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
