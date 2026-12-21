import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface DashboardHeroBannerProps {
  welcomeText: string;
  heading: string;
  description: string;
  actionLabel: string;
  actionTo: string;
}

export const DashboardHeroBanner: React.FC<DashboardHeroBannerProps> = ({
  welcomeText,
  heading,
  description,
  actionLabel,
  actionTo,
}) => {
  return (
    <section className="relative overflow-hidden bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] flex flex-col sm:flex-row items-stretch sm:h-[248px]">
      {/* Subtle curved sage & champagne decorative arcs */}
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -left-16 -bottom-16 w-56 h-56 rounded-full bg-[#E8EDE4]/70 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="hidden sm:block absolute left-[38%] -top-12 w-36 h-36 rounded-full bg-[#D8C3A5]/25 pointer-events-none"
      />

      {/* Left 45%: Vertically centered heading, description & CTA */}
      <div className="relative z-10 sm:w-[48%] lg:w-[45%] px-5 py-5 sm:px-7 sm:py-0 flex flex-col justify-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#315C50] mb-1">
          {welcomeText}
        </p>
        <h1 className="text-[24px] sm:text-[28px] lg:text-[32px] font-extrabold text-[#183A37] leading-[1.15]">
          {heading}
        </h1>
        <p className="text-[13.5px] sm:text-[14px] text-[#64746B] mt-2 leading-snug line-clamp-2">
          {description}
        </p>
        <div className="mt-4">
          <Link to={actionTo}>
            <Button variant="primary" size="md">
              <span>{actionLabel}</span>
              <ArrowRight className="w-4 h-4 text-[#D8C3A5]" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Right 55%: Blended Campus Architecture Imagery (no floating card) */}
      <div className="relative sm:w-[52%] lg:w-[55%] h-40 sm:h-full overflow-hidden">
        <img
          src="/images/campus-hero.jpg"
          alt="Modern university campus building"
          className="w-full h-full object-cover object-center"
        />
        {/* Soft horizontal fade blending image naturally into #FFFEFB */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-[#FFFEFB] via-[#FFFEFB]/75 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="sm:hidden absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#FFFEFB] to-transparent pointer-events-none"
        />
      </div>
    </section>
  );
};
