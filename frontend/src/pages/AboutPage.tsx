
import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Code2,
  Database,
  FileText,
  Heart,
  KeyRound,
  Layers,
  Lock,
  MessageSquare,
  Receipt,
  Server,
  ShieldCheck,
  Sparkles,
  Users,
  Utensils,
  Wallet,
  Wrench,
  Zap,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">

      {/* =========================================================
          HERO
      ========================================================= */}
      <section className="relative overflow-hidden py-20 lg:py-28 bg-gradient-to-b from-indigo-50/50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950 border-b border-slate-200/80 dark:border-slate-800">

        {/* Background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        {/* Gradient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-indigo-400/10 dark:bg-indigo-500/10 blur-3xl rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <div className="text-center max-w-3xl mx-auto space-y-6">

            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border dark:border-indigo-800/50 shadow-sm">
              <Sparkles className="w-4 h-4" />
              <span>PG Management Platform</span>
            </div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white">

              Simplifying
              <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
                {' '}PG Management
              </span>

              <br className="hidden sm:inline" />

              for Owners & Renters
            </h1>

            {/* Description */}
            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              A centralized platform designed to manage hostels, rooms,
              renters, leases, payments, complaints, and everyday PG
              operations from one place.
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">

              <Link
                to="/hostels"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition-all shadow-md hover:shadow-indigo-500/20 active:scale-[0.98]"
              >
                <span>Explore Hostels</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#features"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all shadow-sm"
              >
                <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Explore Features</span>
              </a>

            </div>
          </div>
        </div>
      </section>


      {/* =========================================================
          WHAT IS PG MANAGEMENT
      ========================================================= */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid lg:grid-cols-2 gap-12 items-center">

          {/* Text */}
          <div>

            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-3">
              <Building2 className="w-4 h-4" />
              About the Platform
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">
              One platform for the entire PG lifecycle.
            </h2>

            <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
              Managing a paying-guest accommodation involves much more than
              assigning rooms. Owners need to manage properties, rooms,
              renters, leases, payments, complaints, and daily operations.
            </p>

            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              PG Management brings these workflows together into a single
              application, allowing owners and renters to interact with the
              information they actually need without relying on scattered
              spreadsheets, notebooks, or endless message threads.
            </p>

          </div>


          {/* Stats / Overview Card */}
          <div className="relative">

            <div className="absolute -inset-4 bg-indigo-500/5 dark:bg-indigo-500/10 blur-2xl rounded-full" />

            <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">

              <div className="grid grid-cols-2 gap-4">

                <OverviewCard
                  icon={<Building2 className="w-5 h-5" />}
                  title="Hostels"
                  description="Property management"
                />

                <OverviewCard
                  icon={<Users className="w-5 h-5" />}
                  title="Renters"
                  description="Tenant management"
                />

                <OverviewCard
                  icon={<Receipt className="w-5 h-5" />}
                  title="Ledger"
                  description="Payment tracking"
                />

                <OverviewCard
                  icon={<MessageSquare className="w-5 h-5" />}
                  title="Complaints"
                  description="Issue management"
                />

              </div>

            </div>
          </div>

        </div>
      </section>


      {/* =========================================================
          FEATURES
      ========================================================= */}
      <section
        id="features"
        className="py-20 bg-slate-100/70 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800"
      >

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center max-w-2xl mx-auto mb-14">

            <div className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
              Platform Capabilities
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              Everything connected in one system
            </h2>

            <p className="mt-4 text-slate-600 dark:text-slate-400">
              The platform provides separate workflows for property owners
              and renters while keeping the underlying data centralized.
            </p>

          </div>


          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">

            <FeatureCard
              icon={<Building2 />}
              title="Hostel Management"
              description="Owners can create and manage hostels, rooms, floors, and accommodation details."
            />

            <FeatureCard
              icon={<BedIcon />}
              title="Room Management"
              description="Track room availability, occupancy, capacity, and renter assignments."
            />

            <FeatureCard
              icon={<Users />}
              title="Renter Management"
              description="Maintain renter information and manage their accommodation lifecycle."
            />

            <FeatureCard
              icon={<FileText />}
              title="Lease Management"
              description="Manage active leases, stay periods, rent information, and lease status."
            />

            <FeatureCard
              icon={<Wallet />}
              title="Financial Ledger"
              description="Keep a structured record of rent payments, deposits, dues, and transactions."
            />

            <FeatureCard
              icon={<Wrench />}
              title="Complaint Management"
              description="Renters can raise issues while owners can track and update complaint status."
            />

            <FeatureCard
              icon={<Utensils />}
              title="Mess Management"
              description="Owners can manage and communicate mess and meal-related information."
            />

            <FeatureCard
              icon={<ShieldCheck />}
              title="Role-Based Access"
              description="Different workflows and permissions are provided for owners and renters."
            />

            <FeatureCard
              icon={<Zap />}
              title="REST API"
              description="The application is powered by a structured REST API for frontend communication."
            />

          </div>
        </div>
      </section>


      {/* =========================================================
          OWNER / RENTER
      ========================================================= */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="text-center max-w-2xl mx-auto mb-14">

          <div className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
            Built for Both Sides
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Different roles. One connected platform.
          </h2>

          <p className="mt-4 text-slate-600 dark:text-slate-400">
            Owners and renters interact with different parts of the system
            according to their responsibilities.
          </p>

        </div>


        <div className="grid lg:grid-cols-2 gap-8">

          {/* OWNER */}
          <RoleCard
            icon={<Building2 className="w-6 h-6" />}
            title="For Property Owners"
            subtitle="Manage your property operations"
            features={[
              'Create and manage hostels',
              'Manage rooms and occupancy',
              'Manage renter information',
              'Create and manage leases',
              'Track financial transactions',
              'Manage complaints',
              'Manage mess information',
              'Access owner dashboard',
            ]}
          />


          {/* RENTER */}
          <RoleCard
            icon={<Users className="w-6 h-6" />}
            title="For Renters"
            subtitle="Manage your stay from one place"
            features={[
              'Explore available hostels',
              'View accommodation information',
              'Access current stay details',
              'View lease information',
              'Track personal transactions',
              'Raise complaints',
              'Track complaint status',
              'Access renter dashboard',
            ]}
          />

        </div>
      </section>


      {/* =========================================================
          TECH STACK
      ========================================================= */}
      <section
        id="tech-stack"
        className="py-20 bg-slate-100/70 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800"
      >

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center max-w-2xl mx-auto mb-14">

            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
              <Code2 className="w-4 h-4" />
              Technology
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              Built with modern backend architecture
            </h2>

            <p className="mt-4 text-slate-600 dark:text-slate-400">
              The application combines a Python backend with a modern
              TypeScript frontend and PostgreSQL database.
            </p>

          </div>


          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">

            <TechCard
              icon={<Server />}
              title="FastAPI"
              subtitle="Backend"
              description="Asynchronous Python framework used to build the REST API."
            />

            <TechCard
              icon={<Database />}
              title="PostgreSQL"
              subtitle="Database"
              description="Relational database used for persistent application data."
            />

            <TechCard
              icon={<Code2 />}
              title="React + TypeScript"
              subtitle="Frontend"
              description="Type-safe frontend architecture with reusable components."
            />

            <TechCard
              icon={<Lock />}
              title="JWT Authentication"
              subtitle="Security"
              description="Token-based authentication with role-based access control."
            />

          </div>


          {/* Additional stack */}
          <div className="mt-8 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">

            <div className="flex items-center gap-3 mb-5">

              <div className="p-2.5 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                <Layers className="w-5 h-5" />
              </div>

              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">
                  Supporting Technologies
                </h3>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tools used across development and deployment
                </p>
              </div>

            </div>


            <div className="flex flex-wrap gap-2">

              {[
                'SQLAlchemy',
                'Alembic',
                'Pydantic',
                'AsyncPG',
                'Git',
                'REST API',
                'Postman',
                'Swagger / OpenAPI',
              ].map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                >
                  {tech}
                </span>
              ))}

            </div>

          </div>

        </div>
      </section>


      {/* =========================================================
          SECURITY / ARCHITECTURE
      ========================================================= */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid lg:grid-cols-2 gap-10 items-center">

          <div>

            <div className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-3">
              Engineering
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-5">
              Designed as a real application, not just a collection of screens.
            </h2>

            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              The platform separates authentication, business logic, data
              access, and API routing into dedicated layers. This keeps the
              application maintainable as features and users grow.
            </p>

          </div>


          <div className="grid sm:grid-cols-2 gap-4">

            <ArchitectureCard
              icon={<KeyRound />}
              title="Authentication"
              description="Secure user authentication and token-based access."
            />

            <ArchitectureCard
              icon={<ShieldCheck />}
              title="Authorization"
              description="Role-aware access for owners and renters."
            />

            <ArchitectureCard
              icon={<Database />}
              title="Data Integrity"
              description="PostgreSQL with relational constraints and migrations."
            />

            <ArchitectureCard
              icon={<Server />}
              title="API Layer"
              description="Structured REST endpoints consumed by the frontend."
            />

          </div>

        </div>
      </section>


      {/* =========================================================
          INTERNSHIP / CREDITS
      ========================================================= */}
      <section className="py-20 bg-slate-900 dark:bg-black text-white border-t border-slate-800">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid lg:grid-cols-2 gap-12 items-center">

            {/* LEFT */}
            <div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-xs font-medium mb-5">
                <Code2 className="w-4 h-4" />
                Internship Project
              </div>

              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-5">
                Built as part of a backend engineering internship.
              </h2>

              <p className="text-slate-400 leading-relaxed mb-5">
                This project was developed as part of an internship assignment
                at Talking crooks Pvt. Ltd.
                focused on building a production-style backend system for
                managing paying-guest accommodations.
              </p>

              <p className="text-slate-400 leading-relaxed">
                The project provided hands-on experience with API design,
                asynchronous programming, database modelling, authentication,
                migrations, Docker, and full-stack integration.
              </p>

            </div>


            {/* RIGHT */}
            <div className="bg-slate-800/70 border border-slate-700 rounded-2xl p-7">

              <h3 className="text-xl font-bold mb-6">
                Project Credits
              </h3>

              <div className="space-y-4">

                <CreditRow
                  label="Project"
                  value="PG Management System"
                />

                <CreditRow
                  label="Role"
                  value="Backend / Full-Stack Developer"
                />

                <CreditRow
                  label="Internship"
                  value="Backend Engineering Internship"
                />

                <CreditRow
                  label="Backend"
                  value="Python + FastAPI"
                />

                <CreditRow
                  label="Database"
                  value="PostgreSQL"
                />

                <CreditRow
                  label="Frontend"
                  value="React + TypeScript"
                />

              </div>


              <div className="mt-7 pt-6 border-t border-slate-700 flex items-center gap-2 text-sm text-slate-400">

                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />

                <span>
                  Built during the internship as a practical full-stack system.
                </span>

              </div>

            </div>

          </div>

        </div>
      </section>


      {/* =========================================================
          FOOTER CTA
      ========================================================= */}
      <section className="py-16 bg-gradient-to-b from-slate-900 to-slate-950 text-white">

        <div className="max-w-3xl mx-auto px-4 text-center">

          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 mb-5">
            <Building2 className="w-6 h-6 text-indigo-400" />
          </div>

          <h2 className="text-3xl font-bold mb-4">
            A simpler way to manage PG operations.
          </h2>

          <p className="text-slate-400 leading-relaxed mb-7">
            From discovering a hostel to managing rooms, leases, payments,
            and complaints, PG Management brings the complete stay lifecycle
            into one platform.
          </p>

          <Link
            to="/hostels"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-colors font-semibold"
          >
            Explore Hostels
            <ArrowRight className="w-4 h-4" />
          </Link>

        </div>

      </section>

    </div>
  );
};


/* =============================================================
   REUSABLE COMPONENTS
============================================================= */

const OverviewCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
}> = ({ icon, title, description }) => (
  <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">

    <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
      {icon}
    </div>

    <h3 className="font-bold text-slate-900 dark:text-white">
      {title}
    </h3>

    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
      {description}
    </p>

  </div>
);


const FeatureCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
}> = ({ icon, title, description }) => (
  <div className="group p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-800 hover:shadow-md transition-all">

    <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
      {icon}
    </div>

    <h3 className="font-bold text-slate-900 dark:text-white mb-2">
      {title}
    </h3>

    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
      {description}
    </p>

  </div>
);


const RoleCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  features: string[];
}> = ({ icon, title, subtitle, features }) => (
  <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">

    <div className="flex items-center gap-4 mb-7">

      <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
        {icon}
      </div>

      <div>

        <h3 className="text-xl font-bold text-slate-900 dark:text-white">
          {title}
        </h3>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>

      </div>

    </div>


    <div className="space-y-3">

      {features.map((feature) => (
        <div
          key={feature}
          className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300"
        >
          <CheckCircle2 className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
          <span>{feature}</span>
        </div>
      ))}

    </div>

  </div>
);


const TechCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  description: string;
}> = ({ icon, title, subtitle, description }) => (
  <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">

    <div className="text-indigo-600 dark:text-indigo-400 mb-4">
      {icon}
    </div>

    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
      {subtitle}
    </span>

    <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1 mb-2">
      {title}
    </h3>

    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
      {description}
    </p>

  </div>
);


const ArchitectureCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
}> = ({ icon, title, description }) => (
  <div className="p-5 rounded-xl bg-slate-100/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">

    <div className="text-indigo-600 dark:text-indigo-400 mb-3">
      {icon}
    </div>

    <h3 className="font-bold text-slate-900 dark:text-white mb-1">
      {title}
    </h3>

    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
      {description}
    </p>

  </div>
);


const CreditRow: React.FC<{
  label: string;
  value: string;
}> = ({ label, value }) => (
  <div className="flex items-center justify-between gap-4 py-2">

    <span className="text-sm text-slate-400">
      {label}
    </span>

    <span className="text-sm font-medium text-slate-200 text-right">
      {value}
    </span>

  </div>
);


/* Simple bed icon using existing lucide-style structure */
const BedIcon = () => (
  <div className="relative w-5 h-5">
    <div className="absolute bottom-0 left-0 w-5 h-2.5 border-2 border-current rounded-sm" />
    <div className="absolute bottom-2.5 left-0 w-1.5 h-2 border-2 border-current rounded-t-sm" />
    <div className="absolute bottom-2.5 left-1.5 right-0 h-0.5 bg-current" />
  </div>
);


export default AboutPage;

