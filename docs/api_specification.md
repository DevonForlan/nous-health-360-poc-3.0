# WP1 API Specification

## GET /api/patients/{patient_id}/medical-record

Retrieve the integrated medical record for a single patient. The first test patient is `P000001`.

### Successful Response

- HTTP 200
- `success=true`
- `data` contains the patient, diagnoses, encounters, observations, medications, clinical notes, appointments, and timeline.
- The caller may supply `request_id` through `X-Request-ID`; otherwise the API generates it.

### Patient Not Found

- HTTP 404
- Error code: `PATIENT_NOT_FOUND`
