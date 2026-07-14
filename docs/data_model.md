# WP1 Data Model

核心八表：patients、encounters、conditions、observations、medications、clinical_notes、appointments、patient_events。

資料庫以 UUID 作內部主鍵；API 使用 P000001、E000001 等業務編號。所有子表透過 patients.id 建立外鍵，病患刪除時子資料採 ON DELETE CASCADE。Observation 同時支援數值與文字結果。
