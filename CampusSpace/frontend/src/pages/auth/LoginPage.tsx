import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Shield,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCampusData } from '@/context/CampusDataContext';
import { Logo } from '@/components/ui/Logo';
import { Button } from '@/components/ui/Button';
import type { UserRole } from '@/types';

const ROLE_CARDS: {
  role: UserRole;
  title: string;
  subtitle: string;
  demoHint: string;
  icon: React.ReactNode;
}[] = [
  {
    role: 'student',
    title: 'Student',
    subtitle: 'Browse venues & request event spaces',
    demoHint: 'STU-2026-0412 · demo1234',
    icon: <GraduationCap className="w-5 h-5" />,
  },
  {
    role: 'faculty',
    title: 'Faculty',
    subtitle: 'Book departmental halls & review requests',
    demoHint: 'FAC-CSE-108 · demo1234',
    icon: <BookOpen className="w-5 h-5" />,
  },
  {
    role: 'admin',
    title: 'Admin',
    subtitle: 'Approve bookings & manage facilities',
    demoHint: 'EMP-ADM-301 · demo1234',
    icon: <UserCheck className="w-5 h-5" />,
  },
  {
    role: 'superadmin',
    title: 'Super Admin',
    subtitle: 'Institution-wide governance & policies',
    demoHint: 'SADM-001 · demo1234',
    icon: <ShieldAlert className="w-5 h-5" />,
  },
];

interface LoginPageProps {
  initialRole?: UserRole;
}

export const LoginPage: React.FC<LoginPageProps> = ({ initialRole }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole || 'student');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (initialRole) {
      setSelectedRole(initialRole);
      setError('');
    }
  }, [initialRole]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Student
  const [studentId, setStudentId] = useState('STU-2026-0412');
  const [studentDept, setStudentDept] = useState('Computer Science & Engineering');
  const [studentPassword, setStudentPassword] = useState('demo1234');

  // Faculty
  const [facultyId, setFacultyId] = useState('FAC-CSE-108');
  const [facultyDept, setFacultyDept] = useState('Computer Science & Engineering');
  const [facultyPassword, setFacultyPassword] = useState('demo1234');

  // Admin
  const [adminName, setAdminName] = useState('Rohan Malhotra');
  const [adminEmail, setAdminEmail] = useState('rohan.malhotra@campusspace.edu');
  const [adminEmpId, setAdminEmpId] = useState('EMP-ADM-301');
  const [adminPassword, setAdminPassword] = useState('demo1234');

  // Super Admin
  const [saName, setSaName] = useState('Dr. Vikramaditya Sen');
  const [saEmail, setSaEmail] = useState('registrar@campusspace.edu');
  const [saId, setSaId] = useState('SADM-001');
  const [saPassword, setSaPassword] = useState('demo1234');

  const { login } = useAuth();
  const { departments } = useCampusData();
  const navigate = useNavigate();

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setError('');
    navigate(`/login/${role}`, { replace: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      let result;
      if (selectedRole === 'student') {
        result = login({
          role: 'student',
          identifier: studentId,
          department: studentDept,
          password: studentPassword,
          rememberMe,
        });
      } else if (selectedRole === 'faculty') {
        result = login({
          role: 'faculty',
          identifier: facultyId,
          department: facultyDept,
          password: facultyPassword,
          rememberMe,
        });
      } else if (selectedRole === 'admin') {
        result = login({
          role: 'admin',
          fullName: adminName,
          email: adminEmail,
          identifier: adminEmpId,
          password: adminPassword,
          rememberMe,
        });
      } else {
        result = login({
          role: 'superadmin',
          fullName: saName,
          email: saEmail,
          identifier: saId,
          password: saPassword,
          rememberMe,
        });
      }

      setLoading(false);
      if (!result.ok) {
        setError(result.error || 'Authentication failed.');
        return;
      }
      navigate(`/${selectedRole}`);
    }, 250);
  };

  const activeCard = ROLE_CARDS.find((r) => r.role === selectedRole)!;

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex flex-col">
      <div className="bg-[#FFFEFB] border-b border-[#E2E5DC] px-4 sm:px-8 h-16 flex items-center justify-between">
        <Link to="/"><Logo /></Link>
        <Link to="/" className="text-[13.5px] font-semibold text-[#183A37] hover:text-[#315C50]">
          Back to Public Website
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[1000px] bg-[#FFFEFB] border border-[#E2E5DC] rounded-[14px] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Campus Architecture Image + Forest Green Overlay + Role Selection */}
          <div className="lg:col-span-5 relative bg-[#183A37] text-white p-6 sm:p-8 flex flex-col justify-between overflow-hidden">
            <img
              src="/images/campus-hero.jpg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-20"
            />
            <div className="relative z-10">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#D8C3A5] mb-2">
                INSTITUTIONAL ACCESS PORTAL
              </p>
              <h1 className="text-[24px] font-bold text-white leading-tight mb-2">
                Select Your Campus Role
              </h1>
              <p className="text-[13.5px] text-white/80 mb-6">
                Sign in through your dedicated CampusSpace portal.
              </p>

              <div className="space-y-2.5" role="tablist" aria-label="Role Selection">
                {ROLE_CARDS.map((opt) => {
                  const active = selectedRole === opt.role;
                  return (
                    <button
                      key={opt.role}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectRole(opt.role)}
                      className={[
                        'w-full text-left p-3.5 rounded-[10px] border transition-colors flex items-start gap-3 cursor-pointer',
                        active
                          ? 'bg-[#315C50] border-[#D8C3A5] text-white'
                          : 'bg-[#183A37]/75 border-white/15 text-white/85 hover:bg-[#244B43]',
                      ].join(' ')}
                    >
                      <span className="mt-0.5 shrink-0 text-[#D8C3A5]">{opt.icon}</span>
                      <span>
                        <span className="block text-[14px] font-bold text-white">{opt.title}</span>
                        <span className="block text-[12px] text-white/75">{opt.subtitle}</span>
                        <span className="block text-[11px] text-[#D8C3A5] mt-0.5 font-mono">
                          Demo: {opt.demoHint}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative z-10 mt-8 pt-4 border-t border-white/15 text-[12px] text-white/80 flex items-start gap-2">
              <Shield className="w-4 h-4 shrink-0 mt-0.5 text-[#D8C3A5]" />
              <span>
                Simulated demo authentication. Passwords are never stored in browser storage.
              </span>
            </div>
          </div>

          {/* Right: Warm Ivory Role-Specific Login Form */}
          <div className="lg:col-span-7 bg-[#F8F5EF]/50 p-6 sm:p-8 flex flex-col justify-center">
            <div className="mb-6">
              <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#315C50]">
                {activeCard.title} Authentication
              </span>
              <h2 className="text-[22px] font-bold text-[#183A37] mt-1">
                Sign in to {activeCard.title} Portal
              </h2>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-[13px] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {selectedRole === 'student' && (
                <>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                      Student ID
                    </label>
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                      Department
                    </label>
                    <select
                      value={studentDept}
                      onChange={(e) => setStudentDept(e.target.value)}
                      className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                      required
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={studentPassword}
                        onChange={(e) => setStudentPassword(e.target.value)}
                        className="w-full h-10 pl-3 pr-10 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label="Toggle password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64746B] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {selectedRole === 'faculty' && (
                <>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                      Faculty ID
                    </label>
                    <input
                      type="text"
                      value={facultyId}
                      onChange={(e) => setFacultyId(e.target.value)}
                      className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                      Department
                    </label>
                    <select
                      value={facultyDept}
                      onChange={(e) => setFacultyDept(e.target.value)}
                      className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                      required
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={facultyPassword}
                        onChange={(e) => setFacultyPassword(e.target.value)}
                        className="w-full h-10 pl-3 pr-10 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label="Toggle password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64746B] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {selectedRole === 'admin' && (
                <>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                      College Email
                    </label>
                    <input
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                        Employee ID
                      </label>
                      <input
                        type="text"
                        value={adminEmpId}
                        onChange={(e) => setAdminEmpId(e.target.value)}
                        className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          className="w-full h-10 pl-3 pr-10 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label="Toggle password visibility"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64746B] cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {selectedRole === 'superadmin' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={saName}
                        onChange={(e) => setSaName(e.target.value)}
                        className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                        Institutional Email
                      </label>
                      <input
                        type="email"
                        value={saEmail}
                        onChange={(e) => setSaEmail(e.target.value)}
                        className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                        Super Admin ID
                      </label>
                      <input
                        type="text"
                        value={saId}
                        onChange={(e) => setSaId(e.target.value)}
                        className="w-full h-10 px-3 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold text-[#183A37] mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={saPassword}
                          onChange={(e) => setSaPassword(e.target.value)}
                          className="w-full h-10 pl-3 pr-10 rounded-[8px] border border-[#E2E5DC] bg-[#FFFEFB] text-[14px]"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          aria-label="Toggle password visibility"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64746B] cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="flex items-center justify-between text-[13px]">
                <label className="inline-flex items-center gap-2 text-[#64746B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-[#E2E5DC] accent-[#183A37]"
                  />
                  <span>Remember Me</span>
                </label>
                <Link to="/forgot-password" className="text-[#315C50] font-medium hover:underline">
                  Forgot Password?
                </Link>
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
                {loading ? 'Signing in...' : `Login as ${activeCard.title}`}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
