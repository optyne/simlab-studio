# SimLab Studio 16

供機電整合丙級第 1、2、4、5 題與工業 4.0 三色分流練習的 3D 設備模擬器。支援自由組裝、獨立感測器、多工件、RFID EPC 讀寫，以及 Siemens OPC UA 控制。學生自行撰寫 PLC 邏輯。

## Mac 教學版

在 GitHub Releases 下載 DMG 與 PLC 教材。支援 macOS 13 以上 Intel 和 Apple Silicon。測試版未簽署及公證，尚未在實體 Mac 或 Siemens CPU 驗收。教師請先在隔離教學環境驗證。模擬急停不具實機安全功能。

- [使用指南](teaching/Guide16.txt)
- [預設 I/O](teaching/IO16.csv)
- [含 EPC 的資料塊](teaching/SimLab16.scl)
- [舊版 32 點資料塊](teaching/SimLab.scl)

兩份 SCL 使用同名資料塊，請擇一使用。模擬器寫入 X、讀取 Y。請依實際 PLC 發布的 NodeId 設定，避免接到生產設備。

## 開發環境

使用 Python 3.12。在專案根目錄執行下列指令，啟動後開啟 http://127.0.0.1:8765/index.html 。

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cd src
python build.py
NO_BROWSER=1 python bridge.py
```

瀏覽器版以 src/plc.json 作為測試設定。macOS 的內嵌視窗另提供儲存設定功能。不要將現場設定、憑證或密碼提交至版本控制。

## 驗證

關閉上述服務後，在 src 執行 `bash local.sh` 測試本機 OPC UA。場景測試另需 Python Playwright 與 /usr/bin/chromium，執行 `bash test.sh run.py`。

src 是組裝場景與 OPC UA 橋接程式，shared 是共用算圖資源，macOS 收錄啟動器、視窗與中繼資料。舊版第 54 屆工作站以編譯好的 skills.html 保存。原始碼包不含雙架構 Python 執行環境與完整 DMG 打包工具。Three.js 授權見 Three-LICENSE.txt。
