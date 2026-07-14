from datetime import date
from app.schemas.medical_record import ApiResponse, MedicalRecordOut

def test_response_schema_minimum():
    record = MedicalRecordOut(patient_id="P000001", name="王小美", gender="female", birth_date=date(1970,5,12), data_source="SYNTHETIC", conditions=[], encounters=[], observations=[], medications=[], clinical_notes=[], appointments=[], timeline=[])
    response = ApiResponse[MedicalRecordOut](success=True, data=record, request_id="req-test")
    assert response.data.patient_id == "P000001"
