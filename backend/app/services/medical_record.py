from datetime import datetime, time, timezone
from decimal import Decimal
from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from app.models.entities import Appointment, ClinicalNote, Encounter, Medication, Observation, Patient, PatientEvent
from app.schemas.medical_record import (
    AppointmentCreate, AppointmentOut, ClinicalNoteCreate, ClinicalNoteOut, ConditionOut,
    EncounterCreate, EncounterOut, MedicalRecordOut, MedicationCreate, MedicationOut,
    ObservationCreate, ObservationOut, PatientSummaryOut, TimelineEventOut,
)

def _new_code(prefix: str) -> str:
    return f"{prefix}{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}{uuid4().hex[:6].upper()}"

def _date_to_datetime(value):
    return datetime.combine(value, time.min, tzinfo=timezone.utc)

def get_patients(db: Session) -> list[PatientSummaryOut]:
    patients = db.scalars(select(Patient).order_by(Patient.patient_id)).all()
    return [PatientSummaryOut.model_validate(patient) for patient in patients]

def get_patient(db: Session, patient_code: str) -> Patient | None:
    return db.scalar(select(Patient).where(Patient.patient_id == patient_code))

def get_encounter(db: Session, patient: Patient, encounter_code: str | None) -> Encounter | None:
    if not encounter_code:
        return None
    return db.scalar(
        select(Encounter).where(
            Encounter.patient_id == patient.id,
            Encounter.encounter_id == encounter_code,
        )
    )

def add_event(
    db: Session,
    patient: Patient,
    event_date: datetime,
    event_type: str,
    title: str,
    description: str | None,
    source_record_type: str,
    source_record_id: str,
) -> None:
    db.add(PatientEvent(
        id=uuid4(),
        event_id=_new_code("EV"),
        patient_id=patient.id,
        event_date=event_date,
        event_type=event_type,
        title=title,
        description=description,
        source_record_type=source_record_type,
        source_record_id=source_record_id,
    ))

def get_medical_record(db: Session, patient_code: str) -> MedicalRecordOut | None:
    stmt = (
        select(Patient)
        .where(Patient.patient_id == patient_code)
        .options(
            selectinload(Patient.encounters), selectinload(Patient.conditions),
            selectinload(Patient.observations), selectinload(Patient.medications),
            selectinload(Patient.clinical_notes), selectinload(Patient.appointments),
            selectinload(Patient.events),
        )
    )
    patient = db.scalar(stmt)
    if patient is None:
        return None
    encounter_codes = {item.id: item.encounter_id for item in patient.encounters}
    observations = []
    for item in sorted(patient.observations, key=lambda x: x.observed_at):
        value = float(item.value_numeric) if item.value_numeric is not None else (item.value_text or "")
        observations.append(ObservationOut(
            observation_id=item.observation_id, type=item.observation_type, name=item.observation_name,
            value=value, unit=item.unit,
            reference_low=float(item.reference_low) if item.reference_low is not None else None,
            reference_high=float(item.reference_high) if item.reference_high is not None else None,
            abnormal_flag=item.abnormal_flag, observed_at=item.observed_at,
        ))
    notes = [ClinicalNoteOut(
        note_id=n.note_id, encounter_id=encounter_codes.get(n.encounter_id), note_type=n.note_type,
        subjective=n.subjective, objective=n.objective, assessment=n.assessment, plan=n.plan,
        recorded_at=n.recorded_at, content=n.content,
    ) for n in sorted(patient.clinical_notes, key=lambda x: x.recorded_at, reverse=True)]
    return MedicalRecordOut(
        patient_id=patient.patient_id, name=patient.name, gender=patient.gender, birth_date=patient.birth_date,
        phone=patient.phone, data_source=patient.data_source, last_visit_date=patient.last_visit_date,
        recommended_followup_date=patient.recommended_followup_date,
        conditions=[ConditionOut.model_validate(x) for x in sorted(patient.conditions, key=lambda x: x.diagnosed_date or patient.birth_date)],
        encounters=[EncounterOut.model_validate(x) for x in sorted(patient.encounters, key=lambda x: x.encounter_date, reverse=True)],
        observations=observations,
        medications=[MedicationOut.model_validate(x) for x in patient.medications], clinical_notes=notes,
        appointments=[AppointmentOut.model_validate(x) for x in sorted(patient.appointments, key=lambda x: x.scheduled_date, reverse=True)],
        timeline=[TimelineEventOut.model_validate(x) for x in sorted(patient.events, key=lambda x: x.event_date, reverse=True)],
    )

def create_encounter(db: Session, patient_code: str, payload: EncounterCreate) -> MedicalRecordOut | None:
    patient = get_patient(db, patient_code)
    if patient is None:
        return None
    encounter_id = _new_code("E")
    encounter = Encounter(
        id=uuid4(),
        encounter_id=encounter_id,
        patient_id=patient.id,
        encounter_date=payload.encounter_date,
        department=payload.department,
        encounter_type=payload.encounter_type,
        chief_complaint=payload.chief_complaint,
    )
    patient.last_visit_date = payload.encounter_date
    db.add(encounter)
    add_event(
        db,
        patient,
        _date_to_datetime(payload.encounter_date),
        "encounter",
        f"{payload.department}就診",
        payload.chief_complaint,
        "encounter",
        encounter_id,
    )
    db.commit()
    return get_medical_record(db, patient_code)

def create_clinical_note(db: Session, patient_code: str, payload: ClinicalNoteCreate) -> MedicalRecordOut | None:
    patient = get_patient(db, patient_code)
    if patient is None:
        return None
    encounter = get_encounter(db, patient, payload.encounter_id)
    recorded_at = payload.recorded_at or datetime.now(timezone.utc)
    note_id = _new_code("N")
    content = payload.content or " ".join(
        part for part in [payload.subjective, payload.objective, payload.assessment, payload.plan] if part
    )
    db.add(ClinicalNote(
        id=uuid4(),
        note_id=note_id,
        patient_id=patient.id,
        encounter_id=encounter.id if encounter else None,
        note_type=payload.note_type,
        subjective=payload.subjective,
        objective=payload.objective,
        assessment=payload.assessment,
        plan=payload.plan,
        content=content,
        recorded_at=recorded_at,
    ))
    add_event(db, patient, recorded_at, "clinical_note", f"{payload.note_type}病歷紀錄", content, "clinical_note", note_id)
    db.commit()
    return get_medical_record(db, patient_code)

def create_observation(db: Session, patient_code: str, payload: ObservationCreate) -> MedicalRecordOut | None:
    patient = get_patient(db, patient_code)
    if patient is None:
        return None
    encounter = get_encounter(db, patient, payload.encounter_id)
    observation_id = _new_code("O")
    numeric_value = None
    text_value = None
    if isinstance(payload.value, (int, float)):
        numeric_value = Decimal(str(payload.value))
    else:
        try:
            numeric_value = Decimal(str(payload.value))
        except Exception:
            text_value = str(payload.value)
    abnormal_flag = payload.abnormal_flag
    if abnormal_flag is None and numeric_value is not None and payload.reference_high is not None:
        abnormal_flag = numeric_value > Decimal(str(payload.reference_high))
    db.add(Observation(
        id=uuid4(),
        observation_id=observation_id,
        patient_id=patient.id,
        encounter_id=encounter.id if encounter else None,
        observation_type=payload.type,
        observation_name=payload.name,
        value_numeric=numeric_value,
        value_text=text_value,
        unit=payload.unit,
        reference_low=Decimal(str(payload.reference_low)) if payload.reference_low is not None else None,
        reference_high=Decimal(str(payload.reference_high)) if payload.reference_high is not None else None,
        abnormal_flag=abnormal_flag,
        observed_at=payload.observed_at,
    ))
    display_value = f"{payload.value}{payload.unit or ''}"
    add_event(db, patient, payload.observed_at, "laboratory", f"{payload.type} {display_value}", payload.name, "observation", observation_id)
    db.commit()
    return get_medical_record(db, patient_code)

def create_medication(db: Session, patient_code: str, payload: MedicationCreate) -> MedicalRecordOut | None:
    patient = get_patient(db, patient_code)
    if patient is None:
        return None
    encounter = get_encounter(db, patient, payload.encounter_id)
    medication_id = _new_code("M")
    db.add(Medication(
        id=uuid4(),
        medication_id=medication_id,
        patient_id=patient.id,
        encounter_id=encounter.id if encounter else None,
        name=payload.name,
        dosage=payload.dosage,
        frequency=payload.frequency,
        start_date=payload.start_date,
        end_date=payload.end_date,
        status=payload.status,
    ))
    event_date = _date_to_datetime(payload.start_date) if payload.start_date else datetime.now(timezone.utc)
    description = " / ".join(part for part in [payload.dosage, payload.frequency, payload.status] if part)
    add_event(db, patient, event_date, "medication", f"用藥：{payload.name}", description, "medication", medication_id)
    db.commit()
    return get_medical_record(db, patient_code)

def create_appointment(db: Session, patient_code: str, payload: AppointmentCreate) -> MedicalRecordOut | None:
    patient = get_patient(db, patient_code)
    if patient is None:
        return None
    appointment_id = _new_code("A")
    db.add(Appointment(
        id=uuid4(),
        appointment_id=appointment_id,
        patient_id=patient.id,
        scheduled_date=payload.scheduled_date,
        department=payload.department,
        status=payload.status,
    ))
    patient.recommended_followup_date = payload.scheduled_date
    add_event(
        db,
        patient,
        _date_to_datetime(payload.scheduled_date),
        "appointment",
        "預約回診",
        f"{payload.department or ''} / {payload.status}".strip(" /"),
        "appointment",
        appointment_id,
    )
    db.commit()
    return get_medical_record(db, patient_code)
