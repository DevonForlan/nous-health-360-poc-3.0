from datetime import date, datetime
from typing import Generic, TypeVar
from pydantic import BaseModel, ConfigDict, Field

class PatientSummaryOut(BaseModel):
    patient_id: str
    name: str
    gender: str
    birth_date: date
    phone: str | None = None
    last_visit_date: date | None = None
    recommended_followup_date: date | None = None
    model_config = ConfigDict(from_attributes=True)

class EncounterOut(BaseModel):
    encounter_id: str; encounter_date: date; department: str; encounter_type: str; chief_complaint: str | None = None
    model_config = ConfigDict(from_attributes=True)
class ConditionOut(BaseModel):
    condition_id: str; code: str | None = None; name: str; diagnosed_date: date | None = None; status: str
    model_config = ConfigDict(from_attributes=True)
class ObservationOut(BaseModel):
    observation_id: str; type: str; name: str | None = None; value: float | str; unit: str | None = None
    reference_low: float | None = None; reference_high: float | None = None; abnormal_flag: bool | None = None; observed_at: datetime
class MedicationOut(BaseModel):
    medication_id: str; name: str; dosage: str | None = None; frequency: str | None = None
    start_date: date | None = None; end_date: date | None = None; status: str
    model_config = ConfigDict(from_attributes=True)
class ClinicalNoteOut(BaseModel):
    note_id: str; encounter_id: str | None = None; note_type: str
    subjective: str | None = None; objective: str | None = None; assessment: str | None = None; plan: str | None = None
    recorded_at: datetime; content: str | None = None
class AppointmentOut(BaseModel):
    appointment_id: str; scheduled_date: date; department: str | None = None; status: str
    model_config = ConfigDict(from_attributes=True)
class TimelineEventOut(BaseModel):
    event_id: str; event_date: datetime; event_type: str; title: str; description: str | None = None
    source_record_type: str | None = None; source_record_id: str | None = None
    model_config = ConfigDict(from_attributes=True)
class MedicalRecordOut(BaseModel):
    patient_id: str; name: str; gender: str; birth_date: date; phone: str | None = None; data_source: str
    last_visit_date: date | None = None; recommended_followup_date: date | None = None
    conditions: list[ConditionOut]; encounters: list[EncounterOut]; observations: list[ObservationOut]
    medications: list[MedicationOut]; clinical_notes: list[ClinicalNoteOut]; appointments: list[AppointmentOut]; timeline: list[TimelineEventOut]
class ErrorDetail(BaseModel):
    code: str; message: str; details: dict | None = None

class EncounterCreate(BaseModel):
    encounter_date: date
    department: str = Field(default="新陳代謝科", min_length=1, max_length=100)
    encounter_type: str = Field(default="outpatient", max_length=30)
    chief_complaint: str | None = None

class ClinicalNoteCreate(BaseModel):
    encounter_id: str | None = None
    note_type: str = Field(default="SOAP", max_length=30)
    subjective: str | None = None
    objective: str | None = None
    assessment: str | None = None
    plan: str | None = None
    content: str | None = None
    recorded_at: datetime | None = None

class ObservationCreate(BaseModel):
    encounter_id: str | None = None
    type: str = Field(default="HbA1c", min_length=1, max_length=100)
    name: str | None = Field(default="糖化血色素", max_length=200)
    value: float | str
    unit: str | None = Field(default="%", max_length=30)
    reference_low: float | None = None
    reference_high: float | None = 7.0
    abnormal_flag: bool | None = None
    observed_at: datetime

class MedicationCreate(BaseModel):
    encounter_id: str | None = None
    name: str = Field(min_length=1, max_length=200)
    dosage: str | None = Field(default=None, max_length=100)
    frequency: str | None = Field(default=None, max_length=100)
    start_date: date | None = None
    end_date: date | None = None
    status: str = Field(default="active", max_length=30)

class AppointmentCreate(BaseModel):
    scheduled_date: date
    department: str | None = Field(default="新陳代謝科", max_length=100)
    status: str = Field(default="scheduled", max_length=30)

T = TypeVar("T")
class ApiResponse(BaseModel, Generic[T]):
    success: bool; data: T | None = None; error: ErrorDetail | None = None; request_id: str
