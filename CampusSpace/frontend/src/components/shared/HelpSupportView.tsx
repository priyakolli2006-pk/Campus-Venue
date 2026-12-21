import React from 'react';
import { HelpCircle, Mail, Phone, ShieldCheck } from 'lucide-react';

export const HelpSupportView: React.FC = () => {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-[24px] font-bold text-[#183A37]">Help &amp; Support</h1>
        <p className="text-[14px] text-[#64746B] mt-1">
          Campus booking guidelines, approval timelines, and facility support contacts.
        </p>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 space-y-4">
        <h2 className="text-[17px] font-bold text-[#183A37] flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[#315C50]" />
          Frequently Asked Questions
        </h2>
        <div className="space-y-3 text-[14px] text-[#64746B]">
          <div>
            <p className="font-semibold text-[#183A37]">How long does booking approval take?</p>
            <p>Student requests pass through Faculty Coordinator review before Campus Admin approval. Faculty requests route directly to Campus Admin.</p>
          </div>
          <div>
            <p className="font-semibold text-[#183A37]">Why can&apos;t I select a venue?</p>
            <p>Venues marked &ldquo;Under Maintenance&rdquo; are temporarily blocked to prevent scheduling into non-operational spaces.</p>
          </div>
          <div>
            <p className="font-semibold text-[#183A37]">How do I report broken AV equipment?</p>
            <p>Use the &ldquo;Report an Issue&rdquo; page in your sidebar to log a ticket with priority and equipment details.</p>
          </div>
        </div>
      </div>

      <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px]">
        <div className="flex items-start gap-3">
          <Mail className="w-4 h-4 text-[#315C50] mt-1 shrink-0" />
          <div>
            <p className="font-semibold text-[#183A37]">Venue Coordination Desk</p>
            <p className="text-[#64746B]">venues@campusspace.edu</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Phone className="w-4 h-4 text-[#315C50] mt-1 shrink-0" />
          <div>
            <p className="font-semibold text-[#183A37]">Emergency AV &amp; Facilities</p>
            <p className="text-[#64746B]">+91 (080) 2410-8800 (Ext. 404)</p>
          </div>
        </div>
      </div>

      <div className="bg-[#E8EDE4] border border-[#315C50]/20 rounded-[10px] p-4 text-[13px] text-[#183A37] flex items-center gap-2.5">
        <ShieldCheck className="w-4 h-4 text-[#315C50] shrink-0" />
        <span>CampusSpace Frontend Demo — All workflows operate on local demonstration state.</span>
      </div>
    </div>
  );
};
