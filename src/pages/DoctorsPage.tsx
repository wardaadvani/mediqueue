import { useEffect, useState } from "react";
import { Star, Stethoscope } from "lucide-react";
import { Card } from "../components/common/Card";
import { EmptyState } from "../components/common/EmptyState";
import { PageHeader } from "../components/common/PageHeader";
import { SearchInput } from "../components/common/SearchInput";
import { StatusBadge } from "../components/common/StatusBadge";
import { useApp } from "../hooks/useApp";
import { useSearchFilter } from "../hooks/useSearchFilter";
import { api } from "../service/api.ts";
import { demoDate } from "../data/appointments";
import { formatCurrency } from "../utils/formatters";

interface ApiDoctor {
  _id: string;
  name: string;
  specialty: string;
  clinicId: string;
  experienceYears: number;
  rating: number;
  languages: string[];
  bio?: string;
  consultationFee: number;
  status: "Available" | "In Consultation" | "On Break" | "On Leave";
}

const today = demoDate(0);

export function DoctorsPage() {
  const { appointments, clinicId } = useApp();
  const [query, setQuery] = useState("");
  const [doctors, setDoctors] = useState<ApiDoctor[]>([]);

  useEffect(() => {
    api
      .get<ApiDoctor[]>(`/doctors?clinicId=${clinicId}`)
      .then(setDoctors)
      .catch(() => {});
  }, [clinicId]);

  const rows = useSearchFilter(doctors, query);

  return (
    <>
      <PageHeader
        title="Doctors"
        subtitle="Doctor profiles, status and today's bookings for the selected clinic."
        icon={Stethoscope}
        action={<SearchInput value={query} onChange={setQuery} placeholder="Search doctor or specialty..." />}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {rows.map((doctor) => {
          const bookedToday = appointments.filter(
            (a) => a.doctorId === doctor._id && a.date === today && a.status !== "Cancelled",
          ).length;

          return (
            <Card key={doctor._id}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-mq-teal-soft p-3 text-mq-teal-dark">
                    <Stethoscope size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-mq-navy">{doctor.name}</h3>
                    <p className="text-sm text-mq-muted">{doctor.specialty}</p>
                  </div>
                </div>
                <StatusBadge value={doctor.status} />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-mq-card-soft p-4 text-center">
                <div>
                  <p className="text-xs text-mq-muted">Booked today</p>
                  <b className="text-mq-navy">{bookedToday}</b>
                </div>
                <div>
                  <p className="text-xs text-mq-muted">Experience</p>
                  <b className="text-mq-navy">{doctor.experienceYears} yrs</b>
                </div>
                <div>
                  <p className="text-xs text-mq-muted">Rating</p>
                  <b className="flex items-center justify-center gap-1 text-mq-navy">
                    <Star size={14} className="fill-mq-warning text-mq-warning" />
                    {doctor.rating}
                  </b>
                </div>
              </div>

              <p className="mt-4 text-sm text-mq-charcoal">{doctor.bio}</p>
              <p className="mt-3 text-xs text-mq-muted">
                Fee: {formatCurrency(doctor.consultationFee)} · Languages: {doctor.languages.join(", ")}
              </p>
            </Card>
          );
        })}
      </div>
      {rows.length === 0 && <EmptyState title="Doctors" />}
    </>
  );
}