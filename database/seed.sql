INSERT INTO patients (patient_id, name, gender, birth_date, phone, data_source, last_visit_date, recommended_followup_date)
VALUES ('P000001', '王小美', 'female', '1970-05-12', '0900-000-001', 'SYNTHETIC', '2026-03-20', '2026-06-20')
ON CONFLICT (patient_id) DO NOTHING;

INSERT INTO encounters (encounter_id, patient_id, encounter_date, department, encounter_type, chief_complaint)
SELECT v.encounter_id, p.id, v.encounter_date, '新陳代謝科', 'outpatient', '糖尿病定期追蹤'
FROM patients p
CROSS JOIN (VALUES
 ('E000001','2025-01-15'::date), ('E000002','2025-04-18'::date),
 ('E000003','2025-07-18'::date), ('E000004','2025-10-17'::date),
 ('E000005','2026-01-16'::date), ('E000006','2026-03-20'::date)
) AS v(encounter_id, encounter_date)
WHERE p.patient_id='P000001'
ON CONFLICT (encounter_id) DO NOTHING;

INSERT INTO conditions (condition_id, patient_id, encounter_id, code, name, diagnosed_date, status)
SELECT 'C000001', p.id, e.id, 'E11', '第二型糖尿病', '2023-01-10', 'active'
FROM patients p LEFT JOIN encounters e ON e.encounter_id='E000001'
WHERE p.patient_id='P000001'
ON CONFLICT (condition_id) DO NOTHING;

INSERT INTO observations (observation_id, patient_id, encounter_id, observation_type, observation_name, value_numeric, unit, reference_high, abnormal_flag, observed_at)
SELECT v.observation_id, p.id, e.id, 'HbA1c', '糖化血色素', v.value_numeric, '%', 7.0, (v.value_numeric > 7.0), v.observed_at
FROM patients p
JOIN (VALUES
 ('O000001','E000001',6.8::numeric,'2025-01-15 09:30:00+08'::timestamptz),
 ('O000002','E000002',7.0::numeric,'2025-04-18 09:30:00+08'::timestamptz),
 ('O000003','E000003',7.2::numeric,'2025-07-18 09:30:00+08'::timestamptz),
 ('O000004','E000004',7.6::numeric,'2025-10-17 09:30:00+08'::timestamptz),
 ('O000005','E000005',8.1::numeric,'2026-01-16 09:30:00+08'::timestamptz),
 ('O000006','E000006',8.7::numeric,'2026-03-20 09:30:00+08'::timestamptz)
) AS v(observation_id, encounter_code, value_numeric, observed_at) ON TRUE
JOIN encounters e ON e.encounter_id=v.encounter_code
WHERE p.patient_id='P000001'
ON CONFLICT (observation_id) DO NOTHING;

INSERT INTO medications (medication_id, patient_id, encounter_id, name, dosage, frequency, start_date, status)
SELECT 'M000001', p.id, e.id, 'Metformin', '500 mg', '每日兩次', '2025-01-15', 'active'
FROM patients p LEFT JOIN encounters e ON e.encounter_id='E000001'
WHERE p.patient_id='P000001'
ON CONFLICT (medication_id) DO NOTHING;

INSERT INTO clinical_notes (note_id, patient_id, encounter_id, note_type, subjective, objective, assessment, plan, content, recorded_at)
SELECT 'N000001', p.id, e.id, 'SOAP',
 '病患自述持續服用 Metformin，近期飲食控制較差。',
 'HbA1c 8.7%，高於控制目標 7.0%。',
 '第二型糖尿病控制不佳，HbA1c 呈持續上升趨勢。',
 '維持 Metformin，進行飲食與運動衛教，建議三個月內回診。',
 '病患糖化血色素持續升高，建議三個月內回診追蹤。',
 '2026-03-20 10:30:00+08'
FROM patients p JOIN encounters e ON e.encounter_id='E000006'
WHERE p.patient_id='P000001'
ON CONFLICT (note_id) DO NOTHING;

INSERT INTO appointments (appointment_id, patient_id, scheduled_date, department, status)
SELECT 'A000001', p.id, '2026-06-20', '新陳代謝科', 'missed'
FROM patients p WHERE p.patient_id='P000001'
ON CONFLICT (appointment_id) DO NOTHING;

INSERT INTO patient_events (event_id, patient_id, event_date, event_type, title, description, source_record_type, source_record_id)
SELECT v.event_id, p.id, v.event_date, v.event_type, v.title, v.description, v.source_record_type, v.source_record_id
FROM patients p
CROSS JOIN (VALUES
 ('EV000001','2023-01-10 00:00:00+08'::timestamptz,'diagnosis','確診第二型糖尿病','建立第二型糖尿病診斷紀錄。','condition','C000001'),
 ('EV000002','2025-01-15 09:30:00+08'::timestamptz,'laboratory','HbA1c 6.8%','糖化血色素在控制目標內。','observation','O000001'),
 ('EV000003','2025-07-18 09:30:00+08'::timestamptz,'laboratory','HbA1c 7.2%','糖化血色素開始高於控制目標。','observation','O000003'),
 ('EV000004','2026-03-20 09:30:00+08'::timestamptz,'laboratory','HbA1c 8.7%','糖化血色素明顯高於控制目標。','observation','O000006'),
 ('EV000005','2026-06-20 00:00:00+08'::timestamptz,'appointment','建議回診日期','病患未依建議日期完成回診。','appointment','A000001')
) AS v(event_id,event_date,event_type,title,description,source_record_type,source_record_id)
WHERE p.patient_id='P000001'
ON CONFLICT (event_id) DO NOTHING;

-- Additional demo patients for a more realistic HIS worklist.
INSERT INTO patients (patient_id, name, gender, birth_date, phone, data_source, last_visit_date, recommended_followup_date)
VALUES
 ('P000002', '林志明', 'male', '1962-11-03', '0900-000-002', 'SYNTHETIC', '2026-05-02', '2026-08-02'),
 ('P000003', '陳雅婷', 'female', '1984-02-21', '0900-000-003', 'SYNTHETIC', '2026-06-11', '2026-07-25'),
 ('P000004', '張國華', 'male', '1955-09-18', '0900-000-004', 'SYNTHETIC', '2026-04-09', '2026-07-09')
ON CONFLICT (patient_id) DO NOTHING;

INSERT INTO encounters (encounter_id, patient_id, encounter_date, department, encounter_type, chief_complaint)
SELECT v.encounter_id, p.id, v.encounter_date, v.department, 'outpatient', v.chief_complaint
FROM patients p
JOIN (VALUES
 ('P000002','E200001','2026-02-03'::date,'心臟內科','高血壓與胸悶追蹤'),
 ('P000002','E200002','2026-05-02'::date,'心臟內科','血壓控制評估'),
 ('P000003','E300001','2026-06-11'::date,'家醫科','孕後體重與貧血追蹤'),
 ('P000004','E400001','2026-04-09'::date,'腎臟內科','慢性腎臟病與水腫追蹤')
) AS v(patient_code, encounter_id, encounter_date, department, chief_complaint) ON p.patient_id = v.patient_code
ON CONFLICT (encounter_id) DO NOTHING;

INSERT INTO conditions (condition_id, patient_id, encounter_id, code, name, diagnosed_date, status)
SELECT v.condition_id, p.id, e.id, v.code, v.name, v.diagnosed_date, 'active'
FROM patients p
JOIN (VALUES
 ('P000002','C200001','E200001','I10','高血壓','2024-03-12'::date),
 ('P000002','C200002','E200001','E78.5','高血脂症','2025-01-20'::date),
 ('P000003','C300001','E300001','D50.9','缺鐵性貧血','2026-06-11'::date),
 ('P000004','C400001','E400001','N18.3','慢性腎臟病第三期','2023-09-08'::date)
) AS v(patient_code, condition_id, encounter_code, code, name, diagnosed_date) ON p.patient_id = v.patient_code
LEFT JOIN encounters e ON e.encounter_id = v.encounter_code
ON CONFLICT (condition_id) DO NOTHING;

INSERT INTO observations (observation_id, patient_id, encounter_id, observation_type, observation_name, value_numeric, unit, reference_low, reference_high, abnormal_flag, observed_at)
SELECT v.observation_id, p.id, e.id, v.observation_type, v.observation_name, v.value_numeric, v.unit, v.reference_low, v.reference_high, v.abnormal_flag, v.observed_at
FROM patients p
JOIN (VALUES
 ('P000002','O200001','E200001','SBP','收縮壓',148::numeric,'mmHg',NULL,130::numeric,true,'2026-02-03 09:00:00+08'::timestamptz),
 ('P000002','O200002','E200002','LDL','低密度脂蛋白',142::numeric,'mg/dL',NULL,100::numeric,true,'2026-05-02 09:15:00+08'::timestamptz),
 ('P000003','O300001','E300001','Hb','血紅素',10.2::numeric,'g/dL',12::numeric,16::numeric,true,'2026-06-11 10:00:00+08'::timestamptz),
 ('P000004','O400001','E400001','eGFR','腎絲球過濾率',42::numeric,'mL/min/1.73m2',60::numeric,NULL,true,'2026-04-09 08:50:00+08'::timestamptz),
 ('P000004','O400002','E400001','Creatinine','肌酸酐',1.8::numeric,'mg/dL',NULL,1.2::numeric,true,'2026-04-09 08:50:00+08'::timestamptz)
) AS v(patient_code, observation_id, encounter_code, observation_type, observation_name, value_numeric, unit, reference_low, reference_high, abnormal_flag, observed_at) ON p.patient_id = v.patient_code
LEFT JOIN encounters e ON e.encounter_id = v.encounter_code
ON CONFLICT (observation_id) DO NOTHING;

INSERT INTO medications (medication_id, patient_id, encounter_id, name, dosage, frequency, start_date, status)
SELECT v.medication_id, p.id, e.id, v.name, v.dosage, v.frequency, v.start_date, 'active'
FROM patients p
JOIN (VALUES
 ('P000002','M200001','E200001','Amlodipine','5 mg','每日一次','2026-02-03'::date),
 ('P000002','M200002','E200002','Atorvastatin','20 mg','睡前一次','2026-05-02'::date),
 ('P000003','M300001','E300001','Ferrous sulfate','325 mg','每日一次','2026-06-11'::date),
 ('P000004','M400001','E400001','Furosemide','20 mg','每日一次','2026-04-09'::date)
) AS v(patient_code, medication_id, encounter_code, name, dosage, frequency, start_date) ON p.patient_id = v.patient_code
LEFT JOIN encounters e ON e.encounter_id = v.encounter_code
ON CONFLICT (medication_id) DO NOTHING;

INSERT INTO clinical_notes (note_id, patient_id, encounter_id, note_type, subjective, objective, assessment, plan, content, recorded_at)
SELECT v.note_id, p.id, e.id, 'SOAP', v.subjective, v.objective, v.assessment, v.plan, v.content, v.recorded_at
FROM patients p
JOIN (VALUES
 ('P000002','N200001','E200002','自述偶有頭暈，居家血壓偏高。','門診血壓 148/92 mmHg，LDL 142 mg/dL。','高血壓與高血脂控制未達標。','調整生活型態，持續用藥，三個月後追蹤。','血壓與血脂控制需加強。','2026-05-02 09:40:00+08'::timestamptz),
 ('P000003','N300001','E300001','產後疲倦與頭暈，睡眠不足。','Hb 10.2 g/dL。','缺鐵性貧血，需補鐵與追蹤。','補充鐵劑，安排六週後抽血。','貧血追蹤與衛教。','2026-06-11 10:30:00+08'::timestamptz),
 ('P000004','N400001','E400001','下肢水腫，夜尿增加。','eGFR 42，Creatinine 1.8 mg/dL。','慢性腎臟病第三期，腎功能需密切追蹤。','低鹽飲食，調整利尿劑，三個月後回診。','腎功能異常與水腫追蹤。','2026-04-09 09:20:00+08'::timestamptz)
) AS v(patient_code, note_id, encounter_code, subjective, objective, assessment, plan, content, recorded_at) ON p.patient_id = v.patient_code
LEFT JOIN encounters e ON e.encounter_id = v.encounter_code
ON CONFLICT (note_id) DO NOTHING;

INSERT INTO appointments (appointment_id, patient_id, scheduled_date, department, status)
SELECT v.appointment_id, p.id, v.scheduled_date, v.department, v.status
FROM patients p
JOIN (VALUES
 ('P000002','A200001','2026-08-02'::date,'心臟內科','scheduled'),
 ('P000003','A300001','2026-07-25'::date,'家醫科','scheduled'),
 ('P000004','A400001','2026-07-09'::date,'腎臟內科','missed')
) AS v(patient_code, appointment_id, scheduled_date, department, status) ON p.patient_id = v.patient_code
ON CONFLICT (appointment_id) DO NOTHING;

INSERT INTO patient_events (event_id, patient_id, event_date, event_type, title, description, source_record_type, source_record_id)
SELECT v.event_id, p.id, v.event_date, v.event_type, v.title, v.description, v.source_record_type, v.source_record_id
FROM patients p
JOIN (VALUES
 ('P000002','EV200001','2026-05-02 09:15:00+08'::timestamptz,'laboratory','LDL 142 mg/dL','血脂高於控制目標。','observation','O200002'),
 ('P000002','EV200002','2026-08-02 00:00:00+08'::timestamptz,'appointment','預約心臟內科回診','追蹤血壓與血脂。','appointment','A200001'),
 ('P000003','EV300001','2026-06-11 10:00:00+08'::timestamptz,'laboratory','Hb 10.2 g/dL','疑似缺鐵性貧血。','observation','O300001'),
 ('P000003','EV300002','2026-07-25 00:00:00+08'::timestamptz,'appointment','預約家醫科回診','追蹤補鐵後血紅素。','appointment','A300001'),
 ('P000004','EV400001','2026-04-09 08:50:00+08'::timestamptz,'laboratory','eGFR 42','腎功能低於正常範圍。','observation','O400001'),
 ('P000004','EV400002','2026-07-09 00:00:00+08'::timestamptz,'appointment','腎臟內科回診未完成','需安排個案追蹤。','appointment','A400001')
) AS v(patient_code, event_id, event_date, event_type, title, description, source_record_type, source_record_id) ON p.patient_id = v.patient_code
ON CONFLICT (event_id) DO NOTHING;
