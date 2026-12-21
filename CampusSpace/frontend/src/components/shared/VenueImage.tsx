import React, { useState } from 'react';
import { Building2 } from 'lucide-react';

interface VenueImageProps {
  src?: string;
  alt: string;
  venueName: string;
  category: string;
  className?: string;
  showReferenceLabel?: boolean;
}

export const VenueImage: React.FC<VenueImageProps> = ({
  src,
  alt,
  venueName,
  category,
  className = '',
  showReferenceLabel = false,
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const hasValidSrc = Boolean(src) && !failed;

  return (
    <div className={`relative w-full aspect-video overflow-hidden bg-[#E8EDE4] ${className}`}>
      {hasValidSrc ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={[
            'w-full h-full object-cover object-center group-hover:scale-[1.035] transition-transform duration-300 ease-out motion-reduce:transition-none motion-reduce:group-hover:scale-100',
            loaded ? 'opacity-100' : 'opacity-90',
          ].join(' ')}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-[#315C50] px-4 text-center">
          <Building2 className="w-6 h-6 text-[#6B9080] mb-1" aria-hidden="true" />
          <span className="text-[12px] font-semibold text-[#183A37]">{venueName}</span>
          <span className="text-[11px] text-[#64746B]">{category}</span>
        </div>
      )}

      {showReferenceLabel && hasValidSrc && (
        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-[4px] bg-[#183A37]/80 text-[#F8F5EF] text-[10px] font-medium">
          Reference image
        </span>
      )}
    </div>
  );
};
