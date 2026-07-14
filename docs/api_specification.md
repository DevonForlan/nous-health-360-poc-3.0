# WP1 API Specification

## GET /api/patients/{patient_id}/medical-record

查詢單一病患的整合病歷。第一版測試病患為 `P000001`。

### 成功回應

- HTTP 200
- `success=true`
- `data` 包含病患、診斷、就診、檢驗、用藥、病歷、預約與時間軸。
- `request_id` 可由呼叫端以 `X-Request-ID` 傳入；未提供時由 API 產生。

### 查無病患

- HTTP 404
- error code：`PATIENT_NOT_FOUND`
