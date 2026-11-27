import { useEffect, useState } from "react";
import { BedDouble, Building2, Clock, MapPin, Phone } from "lucide-react";
import { Card } from "../components/common/Card";
import { DataTable } from "../components/common/DataTable";
import { PageHeader } from "../components/common/PageHeader";
import { StatusBadge } from "../components/common/StatusBadge";
import { useApp } from "../hooks/useApp";
import { api } from "../service/api.ts";

interface ApiClinic {
  _id: string;
  clinicId: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  openingHours: string;
  status: "Open" | "Closed";
  totalSlots: number;
}

interface ApiRoom {
  _id: string;
  name: string;
  type: string;
  floor: number;
  capacity: number;
  status: string;
  assignedDoctor?: { _id: string; name: string } | null;
}

export function ClinicsPage() {
  const { clinicId, setClinicId, showToast } = useApp();
  const [clinics, setClinics] = useState<ApiClinic[]>([]);
  const [rooms, setRooms] = useState<ApiRoom[]>([]);

  useEffect(() => {
    api
      .get<ApiClinic[]>("/clinics")
      .then(setClinics)
      .catch(() => showToast("error", "Clinics load nahi hue. Server chal raha hai?"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    api
      .get<ApiRoom[]>(`/clinics/rooms?clinicId=${clinicId}`)
      .then(setRooms)
      .catch(() => showToast("error", "Rooms load nahi hue."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinicId]);

  const selected = clinics.find((c) => c.clinicId === clinicId) ?? clinics[0];

  return (
    <>
      <PageHeader
        title="Clinics & Rooms"
        subtitle="Select a branch to see its rooms. This also changes the clinic shown in the header."
        icon={Building2}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {clinics.map((clinic) => {
          const isSelected = clinic.clinicId === clinicId;
          return (
            <div
              key={clinic._id}
              role="button"
              tabIndex={0}
              onClick={() => setClinicId(clinic.clinicId)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setClinicId(clinic.clinicId);
              }}
              className={`cursor-pointer rounded-2xl border bg-white p-5 shadow-mq-card transition hover:-translate-y-1 ${
                isSelected ? "border-mq-teal ring-2 ring-mq-teal/30" : "border-mq-border"
              }`}
            >
              <div className="flex items-start justify-between">
                <Building2 className="text-mq-teal-dark" size={24} />
                <StatusBadge value={clinic.status} />
              </div>
              <h3 className="mt-3 font-bold text-mq-navy">{clinic.name}</h3>
              <p className="mt-1 flex items-start gap-1 text-xs text-mq-muted">
                <MapPin size={13} className="mt-0.5 shrink-0" />
                {clinic.address}, {clinic.city}
              </p>
              <p className="mt-2 flex items-center gap-1 text-xs text-mq-muted">
                <Clock size={13} /> {clinic.openingHours}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-mq-muted">
                <Phone size={13} /> {clinic.phone}
              </p>
              <p className="mt-3 text-sm font-semibold text-mq-teal-dark">{clinic.totalSlots} total slots</p>
            </div>
          );
        })}
      </div>

      <Card className="mt-6">
        <div className="mb-4 flex items-center gap-2">
          <BedDouble size={18} className="text-mq-teal-dark" />
          <h2 className="font-bold text-mq-navy">Rooms at {selected?.name ?? "..."}</h2>
        </div>
        <DataTable headers={["Room", "Type", "Floor", "Capacity", "Assigned doctor", "Status"]}>
          {rooms.map((room) => (
            <tr key={room._id} className="hover:bg-mq-card-soft">
              <td className="px-4 py-3 font-semibold">{room.name}</td>
              <td className="px-4 py-3">{room.type}</td>
              <td className="px-4 py-3">{room.floor}</td>
              <td className="px-4 py-3">{room.capacity}</td>
              <td className="px-4 py-3 text-mq-muted">{room.assignedDoctor?.name ?? "—"}</td>
              <td className="px-4 py-3">
                <StatusBadge value={room.status} />
              </td>
            </tr>
          ))}
        </DataTable>
      </Card>
    </>
  );
}