import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError('Please complete all required fields.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div className="bg-[#F8F5EF]">
      <section className="bg-[#FFFEFB] border-b border-[#E2E5DC] py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#315C50] mb-2">
            CAMPUS FACILITIES DESK
          </p>
          <h1 className="text-[32px] sm:text-[38px] font-extrabold text-[#183A37]">
            Contact Campus Administration
          </h1>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <div className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 space-y-4">
              <h2 className="text-[18px] font-bold text-[#183A37]">Central Venue Office</h2>
              <p className="flex items-start gap-3 text-[14px] text-[#64746B]">
                <MapPin className="w-4 h-4 text-[#315C50] mt-0.5 shrink-0" />
                <span>Administration Wing, Ground Floor, Room 104</span>
              </p>
              <p className="flex items-center gap-3 text-[14px] text-[#64746B]">
                <Mail className="w-4 h-4 text-[#315C50] shrink-0" />
                <span>venues@campusspace.edu</span>
              </p>
              <p className="flex items-center gap-3 text-[14px] text-[#64746B]">
                <Phone className="w-4 h-4 text-[#315C50] shrink-0" />
                <span>+91 (080) 2410-8800 · Mon–Sat, 08:30–18:00</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="border border-[#16A34A]/30 bg-[#DCFCE7] rounded-[12px] p-8">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#16A34A] shrink-0" />
                  <div>
                    <h2 className="text-[18px] font-bold text-[#183A37]">
                      Simulated Inquiry Submitted
                    </h2>
                    <p className="text-[14px] text-[#183A37]/80 mt-1">
                      Thank you, {name}. Your message regarding &ldquo;{subject}&rdquo; has been
                      recorded in this frontend demo.
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-4"
                      onClick={() => {
                        setSubmitted(false);
                        setName('');
                        setEmail('');
                        setSubject('');
                        setMessage('');
                      }}
                    >
                      Send Another Inquiry
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-[#FFFEFB] border border-[#E2E5DC] rounded-[12px] p-6 space-y-4"
              >
                <h2 className="text-[18px] font-bold text-[#183A37]">Send a Message</h2>
                {error && (
                  <p className="text-[13.5px] text-[#DC2626] bg-[#FEE2E2] px-3 py-2 rounded-[6px]">
                    {error}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full p-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                    required
                  />
                </div>

                <Button type="submit" variant="primary" size="md">
                  Submit Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
