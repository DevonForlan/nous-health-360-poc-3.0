import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const patientTabs = [
  ['overview', '病患總覽'],
  ['entry', '醫師輸入'],
  ['encounters', '就診紀錄'],
  ['conditions', '診斷'],
  ['observations', '檢驗／生命徵象'],
  ['medications', '用藥'],
  ['notes', '病歷'],
  ['appointments', '預約'],
  ['timeline', '時間軸'],
];

const navItems = [
  { key: 'home', index: '01', label: '工作首頁' },
  { key: 'patient', index: '02', label: '病患查詢' },
  { key: 'clinic', index: '03', label: '門診作業' },
  { key: 'records', index: '04', label: '病歷管理' },
  { key: 'labs', index: '05', label: '檢驗結果' },
  { key: 'meds', index: '06', label: '用藥管理' },
  { key: 'appointments', index: '07', label: '預約管理' },
];

const today = new Date().toISOString().slice(0, 10);

function normalizeResponse(payload) {
  if (payload?.success === true) return payload.data;
  return payload;
}

function formatDate(value) {
  if (!value) return '—';
  return String(value).slice(0, 10);
}

function ageFromBirthDate(value) {
  if (!value) return '—';
  const birth = new Date(value);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age -= 1;
  return age;
}

function EmptyState({ text = '目前無資料' }) {
  return <div className="empty-state">{text}</div>;
}

function DataTable({ columns, rows, emptyText }) {
  if (!rows?.length) return <EmptyState text={emptyText} />;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id || row.patient_id || row.encounter_id || row.note_id || row.appointment_id || index}>
              {columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key] ?? '—'}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Section({ title, children, action }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <h2>{title}</h2>
        {action}
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function RecordForm({ title, children, onSubmit, busy }) {
  return (
    <form className="record-form" onSubmit={onSubmit}>
      <h3>{title}</h3>
      <div className="form-grid">{children}</div>
      <div className="form-actions">
        <button className="primary-button" type="submit" disabled={busy}>{busy ? '儲存中...' : '儲存到資料庫'}</button>
      </div>
    </form>
  );
}

function App() {
  const [data, setData] = useState(null);
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [activeModule, setActiveModule] = useState('patient');
  const [activeTab, setActiveTab] = useState('overview');
  const [query, setQuery] = useState('P000001');
  const [currentPatientId, setCurrentPatientId] = useState('P000001');
  const [busy, setBusy] = useState(false);

  const [encounterForm, setEncounterForm] = useState({
    encounter_date: today,
    department: '新陳代謝科',
    encounter_type: 'outpatient',
    chief_complaint: '糖尿病規則追蹤，近期血糖控制不穩。',
  });
  const [noteForm, setNoteForm] = useState({
    encounter_id: '',
    note_type: 'SOAP',
    subjective: '病患表示近期外食增加，偶有口渴與疲倦。',
    objective: 'HbA1c 偏高，血壓與體重待追蹤。',
    assessment: '第二型糖尿病控制不佳，需加強飲食與用藥遵從性。',
    plan: '維持 Metformin，安排三個月內回診並加強衛教。',
  });
  const [observationForm, setObservationForm] = useState({
    encounter_id: '',
    type: 'HbA1c',
    name: '糖化血色素',
    value: '8.2',
    unit: '%',
    reference_high: '7.0',
    observed_at: `${today}T09:30:00+08:00`,
  });
  const [medicationForm, setMedicationForm] = useState({
    encounter_id: '',
    name: 'Metformin',
    dosage: '500 mg',
    frequency: '每日兩次',
    start_date: today,
    status: 'active',
  });
  const [appointmentForm, setAppointmentForm] = useState({
    scheduled_date: today,
    department: '新陳代謝科',
    status: 'scheduled',
  });

  async function apiGet(path) {
    const response = await fetch(path);
    const payload = await response.json();
    if (!response.ok) throw new Error(payload?.detail?.error?.message || payload?.error?.message || '讀取失敗');
    return normalizeResponse(payload);
  }

  async function loadPatients() {
    try {
      setPatients(await apiGet('/api/patients'));
    } catch {
      setPatients([]);
    }
  }

  async function loadRecord(patientId = currentPatientId) {
    setError('');
    setNotice('');
    const record = await apiGet(`/api/patients/${patientId}/medical-record`);
    setData(record);
    setCurrentPatientId(record.patient_id);
    setQuery(record.patient_id);
  }

  useEffect(() => {
    loadPatients();
    loadRecord('P000001').catch((err) => setError(err.message));
  }, []);

  async function searchPatient(event) {
    event.preventDefault();
    try {
      setActiveModule('patient');
      setActiveTab('overview');
      await loadRecord(query.trim());
    } catch (err) {
      setError(err.message);
    }
  }

  function openModule(key) {
    setActiveModule(key);
    setNotice('');
    setError('');
    const tabMap = {
      patient: 'overview',
      clinic: 'entry',
      records: 'notes',
      labs: 'observations',
      meds: 'medications',
      appointments: 'appointments',
    };
    if (tabMap[key]) setActiveTab(tabMap[key]);
  }

  async function postRecord(path, payload, successText) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.detail?.error?.message || result?.error?.message || '儲存失敗');
      setData(normalizeResponse(result));
      setNotice(successText);
      await loadPatients();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const latestObservation = useMemo(() => data?.observations?.[data.observations.length - 1], [data]);
  const activeConditions = useMemo(() => data?.conditions?.filter((item) => item.status === 'active') || [], [data]);
  const activeMedications = useMemo(() => data?.medications?.filter((item) => item.status === 'active') || [], [data]);
  const missedAppointments = useMemo(() => data?.appointments?.filter((item) => item.status === 'missed') || [], [data]);
  const encounterOptions = useMemo(() => data?.encounters || [], [data]);

  if (error && !data) {
    return <div className="startup-state"><h1>Nous Health 360</h1><p>{error}</p></div>;
  }
  if (!data) {
    return <div className="startup-state"><h1>Nous Health 360</h1><p>正在載入病患資料...</p></div>;
  }

  const showPatientFrame = activeModule !== 'home';

  const renderOverview = () => (
    <div className="dashboard-grid">
      <Section title="臨床摘要">
        <div className="summary-list">
          <div><span>主要診斷</span><strong>{activeConditions[0]?.name || '—'}</strong></div>
          <div><span>最近就診</span><strong>{formatDate(data.last_visit_date)}</strong></div>
          <div><span>建議回診</span><strong>{formatDate(data.recommended_followup_date)}</strong></div>
          <div><span>資料來源</span><strong>{data.data_source || '—'}</strong></div>
        </div>
      </Section>

      <Section title="重要提醒">
        <div className="alert-list">
          {latestObservation?.abnormal_flag ? <div className="clinical-alert danger"><b>檢驗異常</b><span>{latestObservation.type} {latestObservation.value}{latestObservation.unit}</span></div> : null}
          {missedAppointments.length ? <div className="clinical-alert warning"><b>逾期未回診</b><span>{formatDate(missedAppointments[0].scheduled_date)} 預約未完成</span></div> : null}
          {!latestObservation?.abnormal_flag && !missedAppointments.length ? <div className="clinical-alert normal"><b>目前無重大警示</b><span>請依臨床流程持續追蹤</span></div> : null}
        </div>
      </Section>

      <Section title="目前診斷" action={<button className="link-button" type="button" onClick={() => openModule('records')}>病歷管理</button>}>
        <DataTable rows={activeConditions} emptyText="目前無有效診斷" columns={[
          { key: 'code', label: '代碼' },
          { key: 'name', label: '診斷名稱' },
          { key: 'diagnosed_date', label: '診斷日期', render: (row) => formatDate(row.diagnosed_date) },
          { key: 'status', label: '狀態', render: (row) => <span className="status-pill active">{row.status}</span> },
        ]} />
      </Section>

      <Section title="目前用藥" action={<button className="link-button" type="button" onClick={() => openModule('meds')}>用藥管理</button>}>
        <DataTable rows={activeMedications} emptyText="目前無使用中藥物" columns={[
          { key: 'name', label: '藥品' },
          { key: 'dosage', label: '劑量' },
          { key: 'frequency', label: '頻率' },
          { key: 'start_date', label: '開始日期', render: (row) => formatDate(row.start_date) },
        ]} />
      </Section>

      <Section title="HbA1c 趨勢">
        <div className="trend-area">
          {(data.observations || []).filter((item) => item.type === 'HbA1c').map((item) => (
            <div className={`trend-point ${item.abnormal_flag ? 'high' : ''}`} key={item.observation_id}>
              <div className="trend-value">{item.value}<small>{item.unit}</small></div>
              <div className="trend-date">{formatDate(item.observed_at)}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="最近病患歷程" action={<button className="link-button" type="button" onClick={() => setActiveTab('timeline')}>完整時間軸</button>}>
        <div className="timeline-list">
          {(data.timeline || []).slice(0, 6).map((item, index) => (
            <div className="timeline-row" key={item.event_id || `${item.event_date}-${index}`}>
              <div className="timeline-date">{formatDate(item.event_date)}</div>
              <div className="timeline-marker" />
              <div className="timeline-content"><b>{item.title}</b><p>{item.description}</p></div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );

  const renderHome = () => (
    <div className="module-grid">
      <Section title="今日工作首頁" action={<span className="panel-note">Demo Doctor</span>}>
        <div className="kpi-grid">
          <button type="button" onClick={() => openModule('patient')}><span>病患數</span><b>{patients.length}</b></button>
          <button type="button" onClick={() => openModule('clinic')}><span>門診作業</span><b>{data.encounters?.length || 0}</b></button>
          <button type="button" onClick={() => openModule('labs')}><span>異常檢驗</span><b>{data.observations?.filter((item) => item.abnormal_flag).length || 0}</b></button>
          <button type="button" onClick={() => openModule('appointments')}><span>未完成預約</span><b>{missedAppointments.length}</b></button>
        </div>
      </Section>

      <Section title="病患工作清單">
        <DataTable rows={patients} columns={[
          { key: 'patient_id', label: '病歷號' },
          { key: 'name', label: '姓名' },
          { key: 'gender', label: '性別' },
          { key: 'last_visit_date', label: '最近就診', render: (row) => formatDate(row.last_visit_date) },
          { key: 'recommended_followup_date', label: '建議回診', render: (row) => formatDate(row.recommended_followup_date) },
          { key: 'action', label: '操作', render: (row) => <button className="link-button" type="button" onClick={() => loadRecord(row.patient_id).then(() => openModule('patient'))}>開啟</button> },
        ]} />
      </Section>

      <Section title="快速入口">
        <div className="quick-grid">
          {navItems.slice(1).map((item) => <button key={item.key} type="button" onClick={() => openModule(item.key)}>{item.index} {item.label}</button>)}
        </div>
      </Section>
    </div>
  );

  const renderEntry = () => (
    <div className="entry-grid">
      <Section title="門診作業／醫師輸入工作台" action={<span className="panel-note">寫入 PostgreSQL 並刷新病患資料</span>}>
        <div className="entry-help">目前登入角色為 Demo Doctor。以下表單會直接寫入資料庫，並新增病患時間軸事件。</div>
        {notice ? <div className="toast success">{notice}</div> : null}
        {error ? <div className="toast danger">{error}</div> : null}
      </Section>

      <RecordForm title="新增就診紀錄" busy={busy} onSubmit={(event) => {
        event.preventDefault();
        postRecord(`/api/patients/${currentPatientId}/encounters`, encounterForm, '就診紀錄已儲存');
      }}>
        <Field label="就診日期"><input type="date" value={encounterForm.encounter_date} onChange={(e) => setEncounterForm({ ...encounterForm, encounter_date: e.target.value })} /></Field>
        <Field label="科別"><input value={encounterForm.department} onChange={(e) => setEncounterForm({ ...encounterForm, department: e.target.value })} /></Field>
        <Field label="類型"><select value={encounterForm.encounter_type} onChange={(e) => setEncounterForm({ ...encounterForm, encounter_type: e.target.value })}><option value="outpatient">門診</option><option value="emergency">急診</option><option value="telehealth">遠距</option></select></Field>
        <Field label="主訴"><textarea value={encounterForm.chief_complaint} onChange={(e) => setEncounterForm({ ...encounterForm, chief_complaint: e.target.value })} /></Field>
      </RecordForm>

      <RecordForm title="新增 SOAP 病歷" busy={busy} onSubmit={(event) => {
        event.preventDefault();
        postRecord(`/api/patients/${currentPatientId}/clinical-notes`, { ...noteForm, encounter_id: noteForm.encounter_id || null }, 'SOAP 病歷已儲存');
      }}>
        <Field label="關聯就診"><select value={noteForm.encounter_id} onChange={(e) => setNoteForm({ ...noteForm, encounter_id: e.target.value })}><option value="">不指定</option>{encounterOptions.map((item) => <option key={item.encounter_id} value={item.encounter_id}>{formatDate(item.encounter_date)} {item.department}</option>)}</select></Field>
        <Field label="S"><textarea value={noteForm.subjective} onChange={(e) => setNoteForm({ ...noteForm, subjective: e.target.value })} /></Field>
        <Field label="O"><textarea value={noteForm.objective} onChange={(e) => setNoteForm({ ...noteForm, objective: e.target.value })} /></Field>
        <Field label="A"><textarea value={noteForm.assessment} onChange={(e) => setNoteForm({ ...noteForm, assessment: e.target.value })} /></Field>
        <Field label="P"><textarea value={noteForm.plan} onChange={(e) => setNoteForm({ ...noteForm, plan: e.target.value })} /></Field>
      </RecordForm>

      <RecordForm title="新增檢驗數值" busy={busy} onSubmit={(event) => {
        event.preventDefault();
        postRecord(`/api/patients/${currentPatientId}/observations`, {
          ...observationForm,
          value: Number.isNaN(Number(observationForm.value)) ? observationForm.value : Number(observationForm.value),
          reference_high: observationForm.reference_high ? Number(observationForm.reference_high) : null,
        }, '檢驗資料已儲存');
      }}>
        <Field label="關聯就診"><select value={observationForm.encounter_id} onChange={(e) => setObservationForm({ ...observationForm, encounter_id: e.target.value })}><option value="">不指定</option>{encounterOptions.map((item) => <option key={item.encounter_id} value={item.encounter_id}>{formatDate(item.encounter_date)} {item.department}</option>)}</select></Field>
        <Field label="項目"><input value={observationForm.type} onChange={(e) => setObservationForm({ ...observationForm, type: e.target.value })} /></Field>
        <Field label="名稱"><input value={observationForm.name} onChange={(e) => setObservationForm({ ...observationForm, name: e.target.value })} /></Field>
        <Field label="數值"><input value={observationForm.value} onChange={(e) => setObservationForm({ ...observationForm, value: e.target.value })} /></Field>
        <Field label="單位"><input value={observationForm.unit} onChange={(e) => setObservationForm({ ...observationForm, unit: e.target.value })} /></Field>
        <Field label="參考上限"><input value={observationForm.reference_high} onChange={(e) => setObservationForm({ ...observationForm, reference_high: e.target.value })} /></Field>
        <Field label="檢驗時間"><input type="datetime-local" value={observationForm.observed_at.slice(0, 16)} onChange={(e) => setObservationForm({ ...observationForm, observed_at: `${e.target.value}:00+08:00` })} /></Field>
      </RecordForm>

      <RecordForm title="新增用藥" busy={busy} onSubmit={(event) => {
        event.preventDefault();
        postRecord(`/api/patients/${currentPatientId}/medications`, { ...medicationForm, encounter_id: medicationForm.encounter_id || null }, '用藥資料已儲存');
      }}>
        <Field label="藥品"><input value={medicationForm.name} onChange={(e) => setMedicationForm({ ...medicationForm, name: e.target.value })} /></Field>
        <Field label="劑量"><input value={medicationForm.dosage} onChange={(e) => setMedicationForm({ ...medicationForm, dosage: e.target.value })} /></Field>
        <Field label="頻率"><input value={medicationForm.frequency} onChange={(e) => setMedicationForm({ ...medicationForm, frequency: e.target.value })} /></Field>
        <Field label="開始日期"><input type="date" value={medicationForm.start_date} onChange={(e) => setMedicationForm({ ...medicationForm, start_date: e.target.value })} /></Field>
        <Field label="狀態"><select value={medicationForm.status} onChange={(e) => setMedicationForm({ ...medicationForm, status: e.target.value })}><option value="active">使用中</option><option value="stopped">停用</option><option value="completed">完成</option></select></Field>
      </RecordForm>

      <RecordForm title="新增預約" busy={busy} onSubmit={(event) => {
        event.preventDefault();
        postRecord(`/api/patients/${currentPatientId}/appointments`, appointmentForm, '預約資料已儲存');
      }}>
        <Field label="預約日期"><input type="date" value={appointmentForm.scheduled_date} onChange={(e) => setAppointmentForm({ ...appointmentForm, scheduled_date: e.target.value })} /></Field>
        <Field label="科別"><input value={appointmentForm.department} onChange={(e) => setAppointmentForm({ ...appointmentForm, department: e.target.value })} /></Field>
        <Field label="狀態"><select value={appointmentForm.status} onChange={(e) => setAppointmentForm({ ...appointmentForm, status: e.target.value })}><option value="scheduled">已預約</option><option value="completed">已完成</option><option value="missed">未回診</option><option value="cancelled">取消</option></select></Field>
      </RecordForm>
    </div>
  );

  const renderEncounters = () => <Section title="門診／就診紀錄"><DataTable rows={data.encounters} columns={[
    { key: 'encounter_date', label: '就診日期', render: (row) => formatDate(row.encounter_date) },
    { key: 'department', label: '科別' },
    { key: 'encounter_type', label: '類型' },
    { key: 'chief_complaint', label: '主訴' },
  ]} /></Section>;

  const renderConditions = () => <Section title="診斷紀錄"><DataTable rows={data.conditions} columns={[
    { key: 'code', label: '代碼' },
    { key: 'name', label: '診斷名稱' },
    { key: 'diagnosed_date', label: '診斷日期', render: (row) => formatDate(row.diagnosed_date) },
    { key: 'status', label: '狀態' },
  ]} /></Section>;

  const renderObservations = () => <Section title="檢驗與生命徵象"><DataTable rows={data.observations} columns={[
    { key: 'observed_at', label: '日期', render: (row) => formatDate(row.observed_at) },
    { key: 'type', label: '項目' },
    { key: 'name', label: '名稱' },
    { key: 'value', label: '結果', render: (row) => <b className={row.abnormal_flag ? 'text-danger' : ''}>{row.value} {row.unit}</b> },
    { key: 'reference_high', label: '參考上限' },
    { key: 'abnormal_flag', label: '判讀', render: (row) => row.abnormal_flag ? <span className="status-pill abnormal">異常</span> : <span className="status-pill normal">正常</span> },
  ]} /></Section>;

  const renderMedications = () => <Section title="用藥紀錄"><DataTable rows={data.medications} columns={[
    { key: 'name', label: '藥品' },
    { key: 'dosage', label: '劑量' },
    { key: 'frequency', label: '頻率' },
    { key: 'start_date', label: '開始日期', render: (row) => formatDate(row.start_date) },
    { key: 'status', label: '狀態' },
  ]} /></Section>;

  const renderNotes = () => <Section title="病歷紀錄">{data.clinical_notes?.length ? data.clinical_notes.map((note) => (
    <article className="note-card" key={note.note_id}>
      <div className="note-meta"><b>{note.note_type}</b><span>{formatDate(note.recorded_at)} {note.encounter_id || ''}</span></div>
      <div className="soap-grid">
        <p><b>S</b>{note.subjective || '—'}</p>
        <p><b>O</b>{note.objective || '—'}</p>
        <p><b>A</b>{note.assessment || '—'}</p>
        <p><b>P</b>{note.plan || '—'}</p>
      </div>
      {note.content ? <p>{note.content}</p> : null}
    </article>
  )) : <EmptyState />}</Section>;

  const renderAppointments = () => <Section title="預約紀錄"><DataTable rows={data.appointments} columns={[
    { key: 'scheduled_date', label: '預約日期', render: (row) => formatDate(row.scheduled_date) },
    { key: 'department', label: '科別' },
    { key: 'status', label: '狀態', render: (row) => <span className={`status-pill ${row.status}`}>{row.status}</span> },
  ]} /></Section>;

  const renderTimeline = () => <Section title="完整時間軸"><div className="timeline-list">{(data.timeline || []).map((item, index) => (
    <div className="timeline-row" key={item.event_id || `${item.event_date}-${index}`}><div className="timeline-date">{formatDate(item.event_date)}</div><div className="timeline-marker"/><div className="timeline-content"><b>{item.title}</b><p>{item.description}</p></div></div>
  ))}</div></Section>;

  const patientTabContent = {
    overview: renderOverview(),
    entry: renderEntry(),
    encounters: renderEncounters(),
    conditions: renderConditions(),
    observations: renderObservations(),
    medications: renderMedications(),
    notes: renderNotes(),
    appointments: renderAppointments(),
    timeline: renderTimeline(),
  };

  function renderModuleContent() {
    if (activeModule === 'home') return renderHome();
    if (activeModule === 'clinic') return renderEntry();
    if (activeModule === 'records') return <div className="module-grid">{renderNotes()}{renderConditions()}{renderTimeline()}</div>;
    if (activeModule === 'labs') return <div className="module-grid">{renderObservations()}<Section title="異常檢驗提醒"><div className="alert-list">{data.observations?.filter((item) => item.abnormal_flag).map((item) => <div className="clinical-alert danger" key={item.observation_id}><b>{item.type}</b><span>{formatDate(item.observed_at)} / {item.value}{item.unit}</span></div>)}</div></Section></div>;
    if (activeModule === 'meds') return <div className="module-grid">{renderMedications()}<Section title="用藥狀態"><div className="summary-list"><div><span>使用中</span><strong>{activeMedications.length}</strong></div><div><span>全部用藥</span><strong>{data.medications?.length || 0}</strong></div></div></Section></div>;
    if (activeModule === 'appointments') return <div className="module-grid">{renderAppointments()}<Section title="預約提醒"><div className="alert-list">{data.appointments?.map((item) => <div className={`clinical-alert ${item.status === 'missed' ? 'warning' : 'normal'}`} key={item.appointment_id}><b>{item.status}</b><span>{formatDate(item.scheduled_date)} / {item.department}</span></div>)}</div></Section></div>;
    return patientTabContent[activeTab];
  }

  return (
    <div className="app-shell">
      <header className="system-bar">
        <div className="brand-block">
          <div className="brand-mark">N</div>
          <div><strong>Nous Health 360</strong><span>模擬 HIS 系統</span></div>
        </div>
        <div className="system-meta"><span>門診系統</span><span>測試環境</span><span>2026-07-13</span><span>使用者：Demo Doctor</span></div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <form className="search-box" onSubmit={searchPatient}>
            <label htmlFor="patient-search">病患查詢</label>
            <div className="search-row"><input id="patient-search" value={query} onChange={(event) => setQuery(event.target.value)} /><button type="submit">查詢</button></div>
          </form>
          <nav>
            {navItems.map((item) => (
              <button className={activeModule === item.key ? 'active' : ''} type="button" key={item.key} onClick={() => openModule(item.key)}>
                <span className="nav-index">{item.index}</span>{item.label}
              </button>
            ))}
          </nav>
          <div className="patient-list">
            <b>Demo 病患</b>
            {patients.map((patient) => (
              <button type="button" key={patient.patient_id} onClick={() => loadRecord(patient.patient_id).then(() => openModule('patient')).catch((err) => setError(err.message))}>
                <span>{patient.patient_id}</span>{patient.name}
              </button>
            ))}
          </div>
          <div className="sidebar-footer">WP1 HIS Simulation 3.0<br />PostgreSQL Write Enabled</div>
        </aside>

        <main className="content-area">
          <div className="breadcrumb">{navItems.find((item) => item.key === activeModule)?.label || '病患查詢'} / {showPatientFrame ? `${data.name} / ${data.patient_id}` : '工作首頁'}</div>

          {showPatientFrame ? (
            <section className="patient-banner">
              <div className="patient-avatar">{data.name?.slice(0, 1)}</div>
              <div className="patient-identity">
                <div className="patient-title"><h1>{data.name}</h1><span className="patient-id">{data.patient_id}</span><span className="status-pill active">門診追蹤中</span></div>
                <div className="patient-demographics">
                  <span>性別：{data.gender}</span><span>年齡：{ageFromBirthDate(data.birth_date)} 歲</span><span>生日：{formatDate(data.birth_date)}</span><span>電話：{data.phone || '未提供'}</span>
                </div>
              </div>
              <div className="patient-actions"><button type="button" className="secondary-button" onClick={() => window.print()}>列印摘要</button><button type="button" className="primary-button" onClick={() => openModule('clinic')}>新增紀錄</button></div>
            </section>
          ) : null}

          {activeModule === 'patient' ? (
            <div className="tab-bar">
              {patientTabs.map(([key, label]) => <button className={activeTab === key ? 'active' : ''} onClick={() => setActiveTab(key)} type="button" key={key}>{label}</button>)}
            </div>
          ) : null}

          <div className="tab-content">{renderModuleContent()}</div>
        </main>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
