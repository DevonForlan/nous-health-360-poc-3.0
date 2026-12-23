# WP1 Data Model

Eight core tables: patients, encounters, conditions, observations, medications, clinical_notes, appointments, patient_events.

The database uses UUIDs as internal primary keys. The API uses business identifiers such as P000001 and E000001. All child tables reference patients.id through foreign keys, and child records use ON DELETE CASCADE when a patient is deleted. Observations support both numeric and textual results.
