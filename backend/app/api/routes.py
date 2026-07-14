from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.medical_record import (
    ApiResponse,
    AppointmentCreate,
    ClinicalNoteCreate,
    EncounterCreate,
    ErrorDetail,
    MedicalRecordOut,
    MedicationCreate,
    ObservationCreate,
    PatientSummaryOut,
)
from app.services.medical_record import (
    create_appointment,
    create_clinical_note,
    create_encounter,
    create_medication,
    create_observation,
    get_medical_record,
    get_patients,
)

router = APIRouter(prefix="/api")


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


def not_found(request_id: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail={
            "success": False,
            "data": None,
            "error": ErrorDetail(code="PATIENT_NOT_FOUND", message="找不到指定病患").model_dump(),
            "request_id": request_id,
        },
    )


@router.get("/patients", response_model=ApiResponse[list[PatientSummaryOut]])
def read_patients(request: Request, db: Session = Depends(get_db)):
    request_id = request.headers.get("X-Request-ID") or f"req-{uuid4()}"
    return ApiResponse[list[PatientSummaryOut]](
        success=True,
        data=get_patients(db),
        error=None,
        request_id=request_id,
    )


@router.get("/patients/{patient_id}/medical-record", response_model=ApiResponse[MedicalRecordOut])
def read_medical_record(patient_id: str, request: Request, db: Session = Depends(get_db)):
    request_id = request.headers.get("X-Request-ID") or f"req-{uuid4()}"
    record = get_medical_record(db, patient_id)
    if record is None:
        raise not_found(request_id)
    return ApiResponse[MedicalRecordOut](success=True, data=record, error=None, request_id=request_id)


@router.post("/patients/{patient_id}/encounters", response_model=ApiResponse[MedicalRecordOut])
def add_encounter(patient_id: str, payload: EncounterCreate, request: Request, db: Session = Depends(get_db)):
    request_id = request.headers.get("X-Request-ID") or f"req-{uuid4()}"
    record = create_encounter(db, patient_id, payload)
    if record is None:
        raise not_found(request_id)
    return ApiResponse[MedicalRecordOut](success=True, data=record, error=None, request_id=request_id)


@router.post("/patients/{patient_id}/clinical-notes", response_model=ApiResponse[MedicalRecordOut])
def add_clinical_note(patient_id: str, payload: ClinicalNoteCreate, request: Request, db: Session = Depends(get_db)):
    request_id = request.headers.get("X-Request-ID") or f"req-{uuid4()}"
    record = create_clinical_note(db, patient_id, payload)
    if record is None:
        raise not_found(request_id)
    return ApiResponse[MedicalRecordOut](success=True, data=record, error=None, request_id=request_id)


@router.post("/patients/{patient_id}/observations", response_model=ApiResponse[MedicalRecordOut])
def add_observation(patient_id: str, payload: ObservationCreate, request: Request, db: Session = Depends(get_db)):
    request_id = request.headers.get("X-Request-ID") or f"req-{uuid4()}"
    record = create_observation(db, patient_id, payload)
    if record is None:
        raise not_found(request_id)
    return ApiResponse[MedicalRecordOut](success=True, data=record, error=None, request_id=request_id)


@router.post("/patients/{patient_id}/medications", response_model=ApiResponse[MedicalRecordOut])
def add_medication(patient_id: str, payload: MedicationCreate, request: Request, db: Session = Depends(get_db)):
    request_id = request.headers.get("X-Request-ID") or f"req-{uuid4()}"
    record = create_medication(db, patient_id, payload)
    if record is None:
        raise not_found(request_id)
    return ApiResponse[MedicalRecordOut](success=True, data=record, error=None, request_id=request_id)


@router.post("/patients/{patient_id}/appointments", response_model=ApiResponse[MedicalRecordOut])
def add_appointment(patient_id: str, payload: AppointmentCreate, request: Request, db: Session = Depends(get_db)):
    request_id = request.headers.get("X-Request-ID") or f"req-{uuid4()}"
    record = create_appointment(db, patient_id, payload)
    if record is None:
        raise not_found(request_id)
    return ApiResponse[MedicalRecordOut](success=True, data=record, error=None, request_id=request_id)
