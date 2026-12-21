import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const AnnouncementBar: React.FC = () => {
  return (
    <div className="bg-[#075BCB] text-white text-[13px] py-2 px-4">
      <div className="mx-auto max-w-[1240px] flex items-center justify-center gap-2 text-center flex-wrap">
        <span className="font-normal text-white/95">
          Introducing Smart Instant Recovery — Keep your campus events running.
        </span>
        <Link
          to="/features"
          className="inline-flex items-center gap-1 font-semibold text-white underline underline-offset-4 decoration-white/60 hover:decoration-white transition-colors"
        >
          <span>Learn More</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};
