# Nous Health 360 POC 3.0

WP1 模擬 HIS/EMR 系統，用於展示病患 360 資料頁、臨床資料查詢，以及醫師端資料登錄流程。

## 功能

- 模擬 HIS 病患查詢與病患個人頁
- 病患總覽、就診、診斷、檢驗、用藥、SOAP 病歷、預約、時間軸
- 多位 Demo 病患資料
- 醫師輸入工作台
  - 新增就診紀錄
  - 新增 SOAP 病歷
  - 新增檢驗數值
  - 新增用藥
  - 新增預約
- 新增資料會寫入 PostgreSQL，並同步新增病患時間軸事件
- 左側 HIS 導覽列 `01` 到 `07` 已可操作
  - `01 工作首頁`：顯示工作量、病患清單與快速入口
  - `02 病患查詢`：病患 360 個人頁與完整分頁
  - `03 門診作業`：醫師輸入與資料登錄
  - `04 病歷管理`：SOAP 病歷、診斷與時間軸
  - `05 檢驗結果`：檢驗列表與異常提醒
  - `06 用藥管理`：用藥列表與用藥狀態
  - `07 預約管理`：預約列表與預約提醒

## 預設 Port

為了降低與常見開發服務衝突，對外 port 不使用常見的 `3000` / `8000`。

```text
Frontend UI: http://localhost:13080
Backend API: http://localhost:18080
PostgreSQL:  localhost:15432
```

容器內部仍使用標準 port：

```text
frontend nginx: 80
backend api:    8000
postgres:       5432
```

## 啟動

```powershell
docker compose up -d --build
```

開啟：

```text
http://localhost:13080
```

Swagger：

```text
http://localhost:18080/docs
```

API 範例：

```text
GET http://localhost:13080/api/patients
GET http://localhost:18080/api/patients/P000001/medical-record
```

## Demo 病患

```text
P000001 / 王小美 / 第二型糖尿病
P000002 / 林志明 / 高血壓與高血脂
P000003 / 陳雅婷 / 缺鐵性貧血
P000004 / 張國華 / 慢性腎臟病
```

## DBeaver 連線

```text
Host: localhost
Port: 15432
Database: nous_health
Username: nous_user
Password: change_me
```

## 自訂 Port

複製 `.env.example` 為 `.env`，修改這三個值：

```text
FRONTEND_HOST_PORT=13080
BACKEND_HOST_PORT=18080
POSTGRES_HOST_PORT=15432
```

例如要把前端改成 `23080`：

```text
FRONTEND_HOST_PORT=23080
```

修改後重啟：

```powershell
docker compose down
docker compose up -d --build
```

## 重新建立資料庫

如果要重新套用 `database/init.sql` 與 `database/seed.sql`：

```powershell
docker compose down -v
docker compose up -d --build
```

只想把 seed 重新套到目前資料庫：

```powershell
cmd /c "docker compose exec -T db psql -U nous_user -d nous_health < database\seed.sql"
```

## 停止

```powershell
docker compose down
```
