import React from 'react';
import { Bell, Check } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { Button } from '@/components/ui/Button';

export const NotificationsView: React.FC = () => {
  const { currentUser } = useAuth();
  const { notifications, markNotificationRead } = useCampusData();

  const roleNotifications = notifications.filter(
    (n) => currentUser && n.targetRoles.includes(currentUser.role)
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">Notifications</h1>
        <p className="text-[14px] text-[#64746B] mt-1">
          Booking approvals, scheduling alerts, and facility updates for your role.
        </p>
      </div>

      {roleNotifications.length === 0 ? (
        <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-8 text-center text-[14px] text-[#64746B]">
          You have no notifications at this time.
        </div>
      ) : (
        <div className="space-y-3">
          {roleNotifications.map((n) => (
            <div
              key={n.id}
              className={[
                'border rounded-[12px] p-4 flex items-start justify-between gap-4',
                n.read
                  ? 'bg-[#FFFEFB] border-[#E2E5DC]'
                  : 'bg-[#E8EDE4]/70 border-[#315C50]/35',
              ].join(' ')}
            >
              <div className="flex items-start gap-3">
                <Bell className="w-4 h-4 text-[#315C50] mt-1 shrink-0" />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[14.5px] font-bold text-[#183A37]">{n.title}</h2>
                    {!n.read && (
                      <span className="px-1.5 py-0.5 rounded-[4px] bg-[#183A37] text-[#D8C3A5] text-[10px] font-bold uppercase">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-[13.5px] text-[#64746B] mt-0.5">{n.message}</p>
                  <p className="text-[11.5px] text-[#64746B] mt-1">{n.createdAt}</p>
                </div>
              </div>

              {!n.read && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => markNotificationRead(n.id)}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Mark Read</span>
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
