from datetime import date, datetime
from decimal import Decimal
from uuid import UUID
from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Numeric, String, Text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.session import Base

class Patient(Base):
    __tablename__ = "patients"
    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    patient_id: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(100))
    gender: Mapped[str] = mapped_column(String(20))
    birth_date: Mapped[date] = mapped_column(Date)
    phone: Mapped[str | None] = mapped_column(String(30))
    data_source: Mapped[str] = mapped_column(String(50))
    last_visit_date: Mapped[date | None] = mapped_column(Date)
    recommended_followup_date: Mapped[date | None] = mapped_column(Date)
    encounters = relationship("Encounter", back_populates="patient", lazy="selectin")
    conditions = relationship("Condition", back_populates="patient", lazy="selectin")
    observations = relationship("Observation", back_populates="patient", lazy="selectin")
    medications = relationship("Medication", back_populates="patient", lazy="selectin")
    clinical_notes = relationship("ClinicalNote", back_populates="patient", lazy="selectin")
    appointments = relationship("Appointment", back_populates="patient", lazy="selectin")
    events = relationship("PatientEvent", back_populates="patient", lazy="selectin")

class Encounter(Base):
    __tablename__ = "encounters"
    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    encounter_id: Mapped[str] = mapped_column(String(50), unique=True)
    patient_id: Mapped[UUID] = mapped_column(ForeignKey("patients.id"))
    encounter_date: Mapped[date] = mapped_column(Date)
    department: Mapped[str] = mapped_column(String(100))
    encounter_type: Mapped[str] = mapped_column(String(30))
    chief_complaint: Mapped[str | None] = mapped_column(Text)
    patient = relationship("Patient", back_populates="encounters")

class Condition(Base):
    __tablename__ = "conditions"
    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    condition_id: Mapped[str] = mapped_column(String(50), unique=True)
    patient_id: Mapped[UUID] = mapped_column(ForeignKey("patients.id"))
    encounter_id: Mapped[UUID | None] = mapped_column(ForeignKey("encounters.id"))
    code: Mapped[str | None] = mapped_column(String(50))
    name: Mapped[str] = mapped_column(String(200))
    diagnosed_date: Mapped[date | None] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(30))
    patient = relationship("Patient", back_populates="conditions")

class Observation(Base):
    __tablename__ = "observations"
    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    observation_id: Mapped[str] = mapped_column(String(50), unique=True)
    patient_id: Mapped[UUID] = mapped_column(ForeignKey("patients.id"))
    encounter_id: Mapped[UUID | None] = mapped_column(ForeignKey("encounters.id"))
    observation_type: Mapped[str] = mapped_column(String(100))
    observation_name: Mapped[str | None] = mapped_column(String(200))
    value_numeric: Mapped[Decimal | None] = mapped_column(Numeric(14,4))
    value_text: Mapped[str | None] = mapped_column(Text)
    unit: Mapped[str | None] = mapped_column(String(30))
    reference_low: Mapped[Decimal | None] = mapped_column(Numeric(14,4))
    reference_high: Mapped[Decimal | None] = mapped_column(Numeric(14,4))
    abnormal_flag: Mapped[bool | None] = mapped_column(Boolean)
    observed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    patient = relationship("Patient", back_populates="observations")

class Medication(Base):
    __tablename__ = "medications"
    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    medication_id: Mapped[str] = mapped_column(String(50), unique=True)
    patient_id: Mapped[UUID] = mapped_column(ForeignKey("patients.id"))
    encounter_id: Mapped[UUID | None] = mapped_column(ForeignKey("encounters.id"))
    name: Mapped[str] = mapped_column(String(200))
    dosage: Mapped[str | None] = mapped_column(String(100))
    frequency: Mapped[str | None] = mapped_column(String(100))
    start_date: Mapped[date | None] = mapped_column(Date)
    end_date: Mapped[date | None] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(30))
    patient = relationship("Patient", back_populates="medications")

class ClinicalNote(Base):
    __tablename__ = "clinical_notes"
    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    note_id: Mapped[str] = mapped_column(String(50), unique=True)
    patient_id: Mapped[UUID] = mapped_column(ForeignKey("patients.id"))
    encounter_id: Mapped[UUID | None] = mapped_column(ForeignKey("encounters.id"))
    note_type: Mapped[str] = mapped_column(String(30))
    subjective: Mapped[str | None] = mapped_column(Text)
    objective: Mapped[str | None] = mapped_column(Text)
    assessment: Mapped[str | None] = mapped_column(Text)
    plan: Mapped[str | None] = mapped_column(Text)
    content: Mapped[str | None] = mapped_column(Text)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    patient = relationship("Patient", back_populates="clinical_notes")

class Appointment(Base):
    __tablename__ = "appointments"
    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    appointment_id: Mapped[str] = mapped_column(String(50), unique=True)
    patient_id: Mapped[UUID] = mapped_column(ForeignKey("patients.id"))
    scheduled_date: Mapped[date] = mapped_column(Date)
    department: Mapped[str | None] = mapped_column(String(100))
    status: Mapped[str] = mapped_column(String(30))
    patient = relationship("Patient", back_populates="appointments")

class PatientEvent(Base):
    __tablename__ = "patient_events"
    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True)
    event_id: Mapped[str] = mapped_column(String(50), unique=True)
    patient_id: Mapped[UUID] = mapped_column(ForeignKey("patients.id"))
    event_date: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    event_type: Mapped[str] = mapped_column(String(50))
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text)
    source_record_type: Mapped[str | None] = mapped_column(String(50))
    source_record_id: Mapped[str | None] = mapped_column(String(50))
    patient = relationship("Patient", back_populates="events")
