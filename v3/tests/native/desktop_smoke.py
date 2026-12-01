#!/usr/bin/env python3
"""Exercise the compiled Tauri app through the real platform WebDriver."""
from contextlib import ExitStack
from pathlib import Path
import json
import hashlib
import os
import select
import subprocess
import sys
import time
import urllib.request
import uuid
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts"))
from native import environment, ROOT
from webdriver import Driver, ELEMENT
from webkit_smoke import port, stop
from sdk_paths import relocate_webkit

def main():
    sdk = ROOT / ".tools/native-sdk"
    application = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / ".cache/native-target/debug/effilife-desktop"
    output = ROOT / "test-results/native-desktop"
    output.mkdir(parents=True, exist_ok=True)
    profile = ROOT / ".cache/native-desktop" / str(uuid.uuid4())
    env = environment()
    for key in ["data", "cache", "config", "run"]:
        directory = profile / key
        directory.mkdir(parents=True, mode=0o700)
        env["XDG_" + ("RUNTIME_DIR" if key == "run" else key.upper() + "_HOME")] = str(directory)
    env.update({"GDK_BACKEND": "x11", "LIBGL_ALWAYS_SOFTWARE": "1", "WEBKIT_DISABLE_DMABUF_RENDERER": "1", "WEBKIT_DISABLE_COMPOSITING_MODE": "1", "XKB_CONFIG_ROOT": str(sdk / "usr/share/X11/xkb"), "WEBKIT_INJECTED_BUNDLE_PATH": str(sdk / "usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/injected-bundle"), "TAURI_WEBVIEW_AUTOMATION": "true"})
    if os.geteuid() == 0:
        env["WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS"] = "1"
    with ExitStack() as cleanup:
        log = cleanup.enter_context((output / "process.log").open("w"))
        display = subprocess.Popen([str(sdk / "usr/bin/Xvfb"), "-displayfd", "1", "-screen", "0", "1440x1000x24", "-nolisten", "tcp"], stdout=subprocess.PIPE, stderr=log, env=env, start_new_session=True)
        cleanup.callback(stop, display)
        if not select.select([display.stdout], [], [], 15)[0]:
            raise RuntimeError("Xvfb did not allocate a display")
        number = display.stdout.readline().decode().strip()
        if not number:
            raise RuntimeError("Xvfb failed; see process.log")
        env["DISPLAY"] = ":" + number
        def snapshot(name):
            subprocess.run([sys.executable, str(ROOT / "scripts/capture-display.py"), str(output / name), "0", "0", "1440", "1000"], env=env, check=True)
        driver_port, native_port = port(), port()
        relocate_webkit(ROOT, env)
        command = [str(sdk / "usr/bin/dbus-run-session"), "--", str(ROOT / ".tools/tauri-driver/bin/tauri-driver"), "--port", str(driver_port), "--native-port", str(native_port), "--native-driver", str(sdk / "usr/bin/WebKitWebDriver")]
        process = subprocess.Popen(command, stdout=log, stderr=log, env=env, cwd=output, start_new_session=True)
        cleanup.callback(stop, process)
        endpoint = "http://127.0.0.1:" + str(driver_port)
        for attempt in range(100):
            try:
                with urllib.request.urlopen(endpoint + "/status", timeout=1):
                    break
            except Exception:
                time.sleep(0.1)
        print("Starting actual Tauri desktop smoke:", application, flush=True)
        driver = Driver(endpoint, {"tauri:options": {"application": str(application)}})
        sessions = [driver]
        def close_sessions():
            for session in sessions:
                try:
                    session.close()
                except RuntimeError:
                    pass
        cleanup.callback(close_sessions)
        driver.wait(lambda: driver.script("return document.querySelector('h1')?.textContent === '让每一份投入，都有迹可循。'"), "native application startup")
        features = driver.script("return {native:!!window.__TAURI_INTERNALS__,origin:location.origin,secure:isSecureContext,uuid:typeof crypto.randomUUID}")
        assert features["native"] and features["uuid"] == "function", features
        driver.script("window.cspProbe={executed:false,violation:false};document.addEventListener('securitypolicyviolation',e=>{if(e.blockedURI==='inline'&&e.effectiveDirective.startsWith('script-src'))window.cspProbe.violation=true});const probe=document.createElement('script');probe.textContent='window.cspProbe.executed=true';document.body.append(probe);")
        driver.wait(lambda: driver.script("return window.cspProbe.violation"), "main-window CSP blocks injected inline scripts")
        assert driver.script("return window.cspProbe.executed") is False
        driver.script("location.hash='/time?date=2024-03-01'")
        driver.wait(lambda: driver.script("return document.querySelector('input[type=date]')?.value === '2024-03-01'"), "historical day")
        driver.button("上一天")
        driver.wait(lambda: driver.script("return location.hash.endsWith('date=2024-02-29')"), "leap day navigation")
        driver.button("记录行动", "document.querySelector('.app-topbar')")
        driver.wait(lambda: driver.script("return document.querySelectorAll('[role=dialog] input[type=datetime-local]')[1]?.value.startsWith('2024-02-29T')"), "historical recording date")
        driver.button("取消", "document.querySelector('[role=dialog]')")
        driver.script("location.hash='/todos'")
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('.quick-capture'))"))
        driver.fill(driver.element(".quick-capture input"), "原生桌面真实待办")
        driver.button("添加待办", "document.querySelector('.quick-capture')")
        driver.wait(lambda: driver.script("return document.querySelector('.list-row')?.textContent.includes('原生桌面真实待办')"))
        driver.call("POST", "/refresh", {})
        driver.wait(lambda: driver.script("return document.querySelector('.list-row')?.textContent.includes('原生桌面真实待办')"), "native IndexedDB persistence")
        driver.button("更多操作", "document.querySelector('.list-row')")
        driver.click(driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('[role=menuitem]')).find(item=>item.textContent.trim()==='编辑') || null")))
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('[role=dialog] input[type=datetime-local]'))"))
        driver.script("const field=document.querySelector('[role=dialog] input[type=datetime-local]');field.value='2024-01-01T12:00';field.dispatchEvent(new Event('input',{bubbles:true}))")
        driver.button("保存", "document.querySelector('[role=dialog]')")
        driver.wait(lambda: driver.script("return document.querySelector('.inbox-count')?.textContent === '1'"), "native reminder badge")
        driver.click(driver.element(".inbox-link"))
        driver.button("全部标为已读")
        driver.wait(lambda: driver.script("return !document.querySelector('.inbox-count') && Boolean(document.querySelector('.inbox-row'))"), "native receipt")
        deadline = driver.script("return document.querySelector('.inbox-row time').dateTime")
        driver.click(driver.element(".snooze-button"))
        driver.click(driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('[role=menuitem]')).find(item => item.textContent.trim() === '30 分钟后')")))
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('.wake-time time'))"), "native reminder deferral")
        wake = driver.script("return document.querySelector('.wake-time time').dateTime")
        driver.call("POST", "/refresh", {})
        driver.wait(lambda: driver.script("return document.querySelector('.wake-time time')?.dateTime === arguments[0] && !document.querySelector('.inbox-count')", wake), "reminder deferral after native reload")
        assert driver.script("return document.querySelector('.inbox-row time').dateTime") == deadline
        snapshot("snoozed-reminder.png")
        driver.click(driver.element(".snooze-button"))
        driver.click(driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('[role=menuitem]')).find(item => item.textContent.trim() === '选择日期和时间')")))
        field = driver.wait(lambda: driver.element("[role=dialog] input[type=datetime-local]"), "native absolute reminder input")
        wake = driver.script(
            "const next=new Date(); next.setDate(next.getDate()+1); next.setHours(9,0,0,0);"
            "const input=arguments[0]; input.value=new Date(next.getTime()-next.getTimezoneOffset()*60000).toISOString().slice(0,16);"
            "input.dispatchEvent(new Event('input',{bubbles:true})); return next.toISOString()", field)
        snapshot("custom-reminder.png")
        driver.button("保存", "document.querySelector('[role=dialog]')")
        driver.wait(lambda: driver.script("return document.querySelector('.wake-time time')?.dateTime === arguments[0]", wake), "explicit native reminder appointment")
        driver.call("POST", "/refresh", {})
        driver.wait(lambda: driver.script("return document.querySelector('.wake-time time')?.dateTime === arguments[0] && document.querySelector('.inbox-row time')?.dateTime === arguments[1]", wake, deadline), "native restart retains exact wake time and deadline")
        driver.script("location.hash='/'")
        driver.click(driver.wait(lambda: driver.element(".stats-grid a[href*='/todos/due']")))
        driver.wait(lambda: driver.script("return document.querySelector('.due-row time')?.dateTime === arguments[0] && document.querySelector('.due-link')?.textContent.includes('原生桌面真实待办')", deadline), "snoozed overdue to-do in the home deadline queue")
        snapshot("due-today.png")
        driver.click(driver.element(".due-link"))
        driver.wait(lambda: driver.script("return document.activeElement?.classList.contains('todo-check') && document.querySelector('[data-selected=true] time')?.dateTime === arguments[0]", deadline), "selected original deadline")
        driver.click(driver.element(".back-link"))
        driver.wait(lambda: driver.script("return document.activeElement?.classList.contains('due-link')"), "restore keyboard position in deadline queue")
        driver.click(driver.element(".inbox-link"))
        driver.wait(lambda: driver.script("return document.querySelector('.wake-time time')?.dateTime === arguments[0]", wake), "reviewing due work preserves snooze")
        driver.click(driver.element(".snooze-button"))
        driver.click(driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('[role=menuitem]')).find(item => item.textContent.trim() === '现在提醒')")))
        driver.wait(lambda: driver.script("return document.querySelector('.inbox-count')?.textContent === '1' && !document.querySelector('.wake-time')"), "resumed reminder is unread")
        driver.click(driver.element(".inbox-item .deadline-button"))
        driver.button("明天同一时间", "document.querySelector('[role=dialog]')")
        local_due = driver.script("return document.querySelector('.deadline-form input[type=datetime-local]').value")
        driver.wait(lambda: driver.script("return !document.querySelector('.toast')"), "deadline dialog visible")
        snapshot("change-deadline.png")
        driver.button("保存", "document.querySelector('[role=dialog]')")
        new_due = driver.wait(lambda: driver.script("const at=document.querySelector('.inbox-row time')?.dateTime; return at && at!==arguments[0] ? at : null", deadline), "reschedule the original deadline")
        assert driver.script("return Date.parse(arguments[0]) === new Date(arguments[1]).getTime()", new_due, local_due)
        driver.call("POST", "/refresh", {})
        driver.wait(lambda: driver.script("return document.querySelector('.inbox-row time')?.dateTime === arguments[0]", new_due), "new deadline survives native reload")
        driver.script("location.hash='/todos/due'")
        driver.wait(lambda: driver.script("return document.querySelector('.due-agenda h3')?.textContent === '截至今天的待办都处理好了' && !document.querySelector('.due-row')"), "postponed item leaves the due queue")
        driver.click(driver.element(".inbox-link"))
        driver.click(driver.wait(lambda: driver.element(".inbox-row")))
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('.list-row[data-selected=true] .todo-check'))"))
        driver.click(driver.element(".todo-check"))
        driver.script("location.hash='/history?source=todo'")
        driver.wait(lambda: driver.script("return document.querySelector('.activity-row')?.textContent.includes('原生桌面真实待办')"), "completed to-do in activity history")
        driver.click(driver.element(".activity-row"))
        driver.wait(lambda: driver.script("return document.querySelector('.list-row[data-selected=true]')?.textContent.includes('原生桌面真实待办')"), "history opens original to-do")
        driver.script("location.hash='/weekly'")
        driver.wait(lambda: driver.script("return document.querySelectorAll('.week-day').length === 7 && document.querySelectorAll('.stat-value')[2]?.textContent === '1'"), "weekly completion count")
        progress_day = driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('.week-day')).find(row => row.textContent.includes('完成待办 1'))"), "weekly day with completed to-do")
        driver.click(progress_day)
        daily_item = driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('.daily-review .activity-row')).find(row => row.textContent.includes('原生桌面真实待办'))"), "untimed completed to-do on the daily review")
        assert driver.script("return Array.from(document.querySelectorAll('.daily-review dd')).map(node => node.textContent)") == ["0 分钟", "0", "1"]
        driver.click(daily_item)
        driver.wait(lambda: driver.script("return document.querySelector('.list-row[data-selected=true]')?.textContent.includes('原生桌面真实待办')"), "daily completion source")
        driver.click(driver.element(".back-link"))
        driver.wait(lambda: driver.script("return document.activeElement?.classList.contains('activity-row') && document.activeElement.textContent.includes('原生桌面真实待办')"), "daily review restores the original row")
        snapshot("daily-review.png")
        driver.click(driver.element(".back-link"))
        driver.button("查看明细")
        driver.click(driver.element(".activity-row"))
        driver.wait(lambda: driver.script("return document.querySelector('.list-row[data-selected=true]')?.textContent.includes('原生桌面真实待办')"), "weekly completion source")
        driver.click(driver.element(".todo-check"))
        driver.script("location.hash='/check-ins'")
        driver.button("新建打卡目标")
        driver.button("保存", "document.querySelector('[role=dialog]')")
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('button.checkin-day:not(:disabled)'))"))
        driver.click(driver.element("button.checkin-day:not(:disabled)"))
        driver.fill(driver.field("名称", "document.querySelector('[role=dialog]')"), "桌面打卡依据")
        driver.fill(driver.element("[role=dialog] input[type=number]"), "5")
        driver.button("保存", "document.querySelector('[role=dialog]')")
        driver.wait(lambda: driver.script("return document.querySelector('.checkin-day.credited')?.getAttribute('aria-label').includes('桌面打卡依据')"), "native recorded check-in")
        driver.script("location.hash='/more/settings'")
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('input[aria-label=\"导入存档\"]'))"))
        forbidden = output / "unselected-path.d3el"
        forbidden.unlink(missing_ok=True)
        driver.script("window.fsProbe=null;window.__TAURI_INTERNALS__.invoke('plugin:fs|write_file',new Uint8Array([1,2,3]),{headers:{path:encodeURIComponent(arguments[0])}}).then(()=>window.fsProbe='unexpected').catch(e=>window.fsProbe=String(e));", str(forbidden))
        rejection = driver.wait(lambda: driver.script("return window.fsProbe"), "unselected native path rejection")
        assert "forbidden" in rejection.lower() and not forbidden.exists(), rejection
        driver.button("导出存档")
        xdotool = str(sdk / "usr/bin/xdotool")
        def save_window():
            result = subprocess.run([xdotool, "search", "--onlyvisible", "--name", "Save|保存"], env=env, capture_output=True, text=True)
            return result.stdout.strip().splitlines()[-1] if result.returncode == 0 and result.stdout.strip() else None
        window = driver.wait(save_window, "native GTK save dialog")
        snapshot("save-dialog.png")
        destination = output / "native-export.d3el"
        destination.unlink(missing_ok=True)
        subprocess.run([xdotool, "windowfocus", "--sync", window, "key", "--clearmodifiers", "ctrl+a"], env=env, check=True)
        subprocess.run([xdotool, "type", "--clearmodifiers", "--delay", "1", destination.name], env=env, check=True)
        subprocess.run([xdotool, "key", "--clearmodifiers", "Return"], env=env, check=True)
        # GTK may first accept the location entry before activating Save.
        time.sleep(0.3)
        if not destination.exists():
            subprocess.run([xdotool, "key", "--clearmodifiers", "alt+s"], env=env, check=True)
        snapshot("save-confirmation.png")
        driver.wait(lambda: destination.is_file() and destination.stat().st_size > 0, "native file write")
        with zipfile.ZipFile(destination) as archive:
            manifest = json.loads(archive.read("manifest.json"))
            payload = archive.read("payload/workspace.json")
            assert hashlib.sha256(payload).hexdigest() == manifest["checksums"]["payload/workspace.json"]
            exported = json.loads(payload)
            assert exported["todos"][0]["title"] == "原生桌面真实待办"
        driver.script("location.hash='/todos'")
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('.quick-capture'))"))
        driver.fill(driver.element(".quick-capture input"), "导出之后添加的事项")
        driver.button("添加待办", "document.querySelector('.quick-capture')")
        driver.wait(lambda: driver.script("return document.querySelectorAll('.list-row').length===2"))
        driver.script("location.hash='/more/settings'")
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('input[aria-label=\"导入存档\"]'))"))
        driver.file(driver.element('input[aria-label="导入存档"]'), destination)
        dialog = "Array.from(document.querySelectorAll('[role=dialog]')).find(e=>e.getAttribute('aria-hidden')!=='true')"
        driver.button("确认替换并导入", dialog)
        driver.wait(lambda: driver.script("return !document.querySelector('[role=dialog]')"), "native archive import")
        driver.script("location.hash='/todos'")
        driver.wait(lambda: driver.script("return document.querySelectorAll('.list-row').length===1 && document.querySelector('.list-row').textContent.includes('原生桌面真实待办')"))
        driver.script("location.hash='/more/settings'")
        driver.button("恢复上一份有效备份")
        driver.button("确认", dialog)
        driver.wait(lambda: driver.script("return !document.querySelector('[role=dialog]')"))
        driver.script("location.hash='/todos'")
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('.quick-capture'))"))
        driver.fill(driver.element(".quick-capture input"), "查找副本前记下的新事项")
        driver.button("添加待办", "document.querySelector('.quick-capture')")
        driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('[data-todo-id]')).some(row => row.textContent.includes('查找副本前记下的新事项'))"))
        driver.script("location.hash='/more/settings'")
        driver.call("POST", "/refresh", {})
        driver.button("导入前的工作区")
        driver.wait(lambda: driver.script("return document.querySelector('.checkpoint-examples')?.textContent.includes('导出之后添加的事项')"), "durable pre-import workspace after rolling restore and a later edit")
        snapshot("pre-import-workspace.png")
        driver.button("恢复这份副本", dialog)
        driver.wait(lambda: driver.script("return !document.querySelector('[role=dialog]')"))
        driver.script("location.hash='/todos'")
        driver.wait(lambda: driver.script("const rows=Array.from(document.querySelectorAll('[data-todo-id]'));return rows.some(row=>row.textContent.includes('导出之后添加的事项')) && rows.every(row=>!row.textContent.includes('查找副本前记下的新事项'))"), "original native workspace after reviewed restoration")
        driver.script("location.hash='/more'")
        driver.wait(lambda: driver.script("return document.querySelectorAll('.more-entry').length===5"), "More management hierarchy")
        assert driver.script("return Array.from(document.querySelectorAll('.more-entry')).map(e=>e.getAttribute('href'))") == ['#/more/categories', '#/more/time-plans', '#/more/rules', '#/more/appearance', '#/more/settings']
        driver.script("location.hash='/more/appearance'")
        driver.button("通透玻璃")
        driver.wait(lambda: driver.script("return document.documentElement.dataset.surfaceEffect==='glass' && getComputedStyle(document.querySelector('.panel')).backdropFilter.includes('blur')"), "native glass material")
        driver.button("卡片高级设置")
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('input[aria-label=\"模糊度\"]'))"), "native material advanced settings")
        driver.button("保存", dialog)
        driver.wait(lambda: driver.script("return !document.querySelector('[role=dialog]')"))
        driver.call("POST", "/refresh", {})
        driver.wait(lambda: driver.script("return document.documentElement.dataset.surfaceEffect==='glass' && document.querySelector('.panel') && getComputedStyle(document.querySelector('.panel')).backdropFilter.includes('blur')"), "native material persistence")
        driver.button("北欧极夜")
        try:
            driver.wait(lambda: driver.script("return document.querySelector('.theme-decoration iframe')?.dataset.ready==='true'"), "native decorative worker")
        except AssertionError:
            snapshot("theme-failure.png")
            print("Native frame state:", driver.script("return {frames:Array.from(document.querySelectorAll('iframe')).map(e=>e.outerHTML),notices:Array.from(document.querySelectorAll('[role=alert]')).map(e=>e.textContent)}"), flush=True)
            frame = driver.script("return document.querySelector('.theme-decoration iframe')")
            if frame:
                driver.call("POST", "/frame", {"id": frame})
                print("Native frame document:", driver.script("return {html:document.documentElement.outerHTML,origin:location.origin,resources:performance.getEntriesByType('resource').map(e=>e.name)}"), flush=True)
            raise
        driver.close()
        sessions.clear()
        driver = Driver(endpoint, {"tauri:options": {"application": str(application)}})
        sessions.append(driver)
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('h1'))"), "native restart")
        driver.script("location.hash='/todos'")
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('.quick-capture')) && document.querySelectorAll('.list-row').length===2"), "durable backup restore after process restart")
        rect = driver.call("GET", "/window/rect")
        subprocess.run([sys.executable, str(ROOT / "scripts/capture-display.py"), str(output / "desktop.png"), *[str(rect[key]) for key in ["x", "y", "width", "height"]]], env=env, check=True)
        exported["preferences"]["timeZone"] = "America/New_York"
        exported["records"].append({
            "id": "precision-test", "title": "重复小时的原始记录", "note": "", "categoryId": exported["categories"][0]["id"],
            "startAt": "2026-11-01T06:15:05.123Z", "endAt": "2026-11-01T06:15:35.456Z", "timing": "actual", "source": "archive",
        })
        exported["timePlanning"] = {
            "plans": [{"id": "office", "name": "办公室日", "mode": "partition", "backgroundCategoryId": "rest",
                       "items": [{"categoryId": "work", "minutes": 481}, {"categoryId": "rest", "minutes": 59.5}]}],
            "rules": [{"id": "fallback", "kind": "default", "value": "", "planId": "office"}], "overrides": {"2026-04-09": "office"},
        }
        task_time_fields = {"categoryId": exported["categories"][0]["id"], "source": "archive", "timing": "actual", "note": ""}
        exported["records"].extend([
            dict(task_time_fields, id="month-index", title="编写索引", categoryId="study", startAt="2026-06-01T03:40:00Z", endAt="2026-06-01T03:55:00Z"),
            dict(task_time_fields, id="month-reference", title="跨月校样", categoryId="study", timing="confirmed-reference", startAt="2026-06-01T03:50:00Z", endAt="2026-06-01T04:20:00Z"),
            dict(task_time_fields, id="native-commute", title="地铁通勤", categoryId="work", note="昨天绕路取书", startAt="2026-11-30T13:00:00Z", endAt="2026-11-30T13:25:00Z"),
            dict(task_time_fields, id="native-first", title="校对第一页", startAt="2026-04-08T13:00:00Z", endAt="2026-04-08T13:20:00Z"),
            dict(task_time_fields, id="native-last", title="核对参考文献", todoId="native-report", startAt="2026-04-09T13:00:00Z", endAt="2026-04-09T13:40:00Z"),
        ])
        exported["todos"].append(dict(exported["todos"][0], id="native-report", title="两日的校样", status="archived", recordIds=["native-first", "native-last"]))
        exported["plans"].append({
            "id": "native-proof", "title": "审读校样", "description": "",
            "createdAt": "2026-04-08T13:00:00Z", "updatedAt": "2026-04-08T13:00:00Z",
            "nodes": [
                {"id": "intro", "title": "引文", "kind": "task", "description": "", "order": 0, "parentId": None, "estimatedMinutes": 0},
                {"id": "appendix", "title": "附录", "kind": "group", "description": "", "order": 1, "parentId": None, "estimatedMinutes": 0, "categoryId": "study"},
                {"id": "appendix-intro", "title": "引文", "kind": "task", "description": "", "order": 0, "parentId": "appendix", "estimatedMinutes": 0},
            ],
            "logs": [{"id": "untimed-intro", "taskId": "intro", "content": "已查到两处出处", "kind": "progress",
                      "occurredAt": "2026-04-08T13:00:00Z", "recordIds": [], "timePrecision": "date"}],
        })
        exported.setdefault("checkIns", []).append({"kind": "plan", "targetId": "native-proof", "daysPerWeek": 2})
        precision_archive = output / "edit-precision.json"
        precision_archive.write_text(json.dumps(exported, ensure_ascii=False))
        driver.script("location.hash='/more/settings'")
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('input[aria-label=\"导入存档\"]'))"))
        driver.file(driver.element('input[aria-label="导入存档"]'), precision_archive)
        driver.button("确认替换并导入", dialog)
        driver.wait(lambda: driver.script("return !document.querySelector('[role=dialog]')"))
        driver.script("location.hash='/weekly?date=2026-04-08'")
        month_link = driver.wait(lambda: driver.element("a[href*='/monthly?']"), "month review offered for the viewed week")
        driver.click(month_link)
        driver.wait(lambda: driver.script("return document.querySelector('.stats-grid .stat-value')?.textContent === '1 小时' && document.querySelectorAll('.month-day').length === 30"), "April month report counts both timed sessions")
        day_link = driver.element("#month-day-2026-04-08")
        driver.call("POST", "/element/" + day_link[ELEMENT] + "/value", {"text": "\ue007"})
        driver.wait(lambda: driver.script("return document.querySelector('.daily-totals dd')?.textContent === '20 分钟'"), "day receives its portion of monthly effort")
        driver.click(driver.element(".back-link"))
        driver.wait(lambda: driver.script("return document.activeElement?.id === 'month-day-2026-04-08'"), "month calendar restores the selected day")
        snapshot("monthly-calendar.png")
        driver.script("location.hash='/monthly?month=2026-05'")
        study = driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('.category-toggle')).find(e=>e.textContent.includes('学习') && e.textContent.includes('20 分钟'))"), "study total for May")
        driver.click(study)
        source = driver.wait(lambda: driver.element("#category-record-month-reference"), "cross-month record in the category")
        assert "10 分钟" in driver.script("return arguments[0].textContent", source)
        assert "已确认参考区间" in driver.script("return arguments[0].textContent", source)
        snapshot("category-sources.png")
        driver.click(source)
        driver.wait(lambda: driver.script("return document.querySelector('h1')?.textContent === '跨月校样' && document.querySelector('.detail-grid')?.textContent.includes('30 分钟')"))
        driver.click(driver.element(".back-link"))
        driver.wait(lambda: driver.script("return document.activeElement?.id === 'category-record-month-reference'"), "focus returns to the source inside the original month")
        driver.script("location.hash='/weekly?date=2026-04-08'")
        driver.click(driver.wait(lambda: driver.element("#report-plan-native-proof"), "plan with untimed progress in weekly review"))
        original_note = driver.wait(lambda: driver.element("#plan-evidence-log-untimed-intro"), "period log evidence")
        assert "未计时" in driver.script("return arguments[0].textContent", original_note)
        driver.script("arguments[0].scrollIntoView({block:'center'})", original_note)
        driver.wait(lambda: driver.script("return !document.querySelector('.toast') && arguments[0].getBoundingClientRect().bottom <= innerHeight", original_note), "original plan note visible before capture")
        snapshot("period-plan-review.png")
        driver.click(original_note)
        driver.wait(lambda: driver.script("return document.activeElement?.dataset.logId === 'untimed-intro'"), "open the original untimed log")
        driver.click(driver.element("#plan-back"))
        driver.wait(lambda: driver.script("return document.activeElement?.id === 'plan-evidence-log-untimed-intro'"), "restore the weekly plan evidence")
        driver.script("location.hash='/check-ins?date=2026-04-15'")
        driver.button("过去六周 · 审读校样")
        driver.wait(lambda: driver.script("return document.querySelectorAll('.habit-week').length === 6 && document.querySelector('.habit-week')?.textContent.includes('1 / 2 天')"), "previous full week credits untimed plan progress")
        snapshot("habit-history.png")
        driver.click(driver.element(".habit-week"))
        driver.wait(lambda: driver.script("return document.activeElement?.id === 'checkin-goal-plan:native-proof' && document.getElementById('checkin-day-plan:native-proof-2026-04-08')?.getAttribute('aria-label').includes('已查到两处出处')"), "review the historic week and its original untimed plan note")
        driver.script("location.hash='/plans/native-proof'")
        task_title = driver.wait(lambda: driver.element("#plan-row-task-intro"), "plan tree offers a task reading link")
        driver.call("POST", "/element/" + task_title[ELEMENT] + "/value", {"text": "\ue007"})
        driver.wait(lambda: driver.script("return document.querySelector('h1')?.textContent === '引文' && document.querySelector('.log-content')?.textContent === '已查到两处出处' && document.querySelector('.task-summary .stat-value')?.textContent === '0 分钟'"), "untimed plan task opens from the keyboard")
        snapshot("plan-task.png")
        driver.click(driver.element(".back-link"))
        driver.wait(lambda: driver.script("return document.activeElement?.id === 'plan-row-task-intro'"), "exact task title focus on return")
        driver.button("附录", "document.querySelector('.plan-tree')")
        driver.wait(lambda: driver.script("return !document.getElementById('plan-row-task-appendix-intro')"), "fold the native appendix")
        driver.fill(driver.element("#plan-task-search"), "附录 引文")
        driver.wait(lambda: driver.script("return document.querySelectorAll('.task-search-result').length === 1 && document.querySelector('.task-search-result .search-task-title')?.id === 'plan-row-task-appendix-intro' && document.querySelector('.locate-task')?.textContent.includes('附录')"), "find the exact folded namesake by its path")
        snapshot("find-plan-task.png")
        driver.click(driver.element(".locate-task"))
        driver.wait(lambda: driver.script("return document.activeElement?.id === 'plan-row-task-appendix-intro' && document.querySelector('#plan-task-search')?.value === ''"), "locate the native result in the original tree")
        driver.button("记录行动")
        plan_field = driver.field("关联事项", dialog)
        driver.click(driver.script("return Array.from(arguments[0].options).find(o=>o.text==='审读校样')", plan_field))
        task_field = driver.field("计划子项", dialog)
        driver.click(driver.script("return Array.from(arguments[0].options).find(o=>o.text==='引文 · 附录')", task_field))
        driver.wait(lambda: driver.script("return arguments[0].value === 'study'", driver.field("时间类别", dialog)), "selected task inherits its own group category")
        driver.click(driver.field("同时记录实际用时", dialog))
        driver.fill(driver.field("这次做了什么？", dialog), "复核附录里的引用")
        snapshot("record-task-path.png")
        driver.button("保存", dialog)
        driver.wait(lambda: driver.script("return !document.querySelector('[role=dialog]')"))
        driver.click(driver.element("#plan-row-task-appendix-intro"))
        driver.wait(lambda: driver.script("return document.querySelector('.log-content')?.textContent === '复核附录里的引用' && document.querySelector('.task-summary .stat-value')?.textContent === '0 分钟'"), "saved progress belongs to the selected same-name task")
        driver.script("location.hash='/time?date=2026-12-01'")
        driver.wait(lambda: driver.script("return document.querySelector('input[type=date]')?.value === '2026-12-01'"))
        driver.button("记录行动", "document.querySelector('.app-topbar')")
        reuse = driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('.recent-choice')).find(e=>e.textContent.includes('地铁通勤'))"), "native recent commute")
        driver.click(reuse)
        assert driver.script("return arguments[0].value", driver.field("名称", dialog)) == "地铁通勤"
        assert driver.script("return arguments[0].value", driver.field("时间类别", dialog)) == "work"
        assert driver.script("return arguments[0].value", driver.field("这次做了什么？", dialog)) == ""
        assert driver.script("return arguments[0].value", driver.field("开始时间", dialog)) == ""
        driver.fill(driver.element("[role=dialog] input[type=number]"), "18")
        snapshot("recent-action.png")
        driver.button("保存", dialog)
        driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('.compact-record-link')).some(link=>link.textContent.includes('地铁通勤') && link.textContent.includes('18 分钟'))"), "saved independent commute uses the new day's interval")
        driver.script("location.hash='/more/time-plans'")
        driver.button("复制分配方案: 办公室日")
        driver.wait(lambda: driver.script("return document.querySelector('[role=dialog] .budget-unit')?.value === 'minutes'"), "precise allocation in minutes")
        assert driver.script("return arguments[0].value", driver.field("工作 目标分钟数", dialog)) == "481"
        assert not driver.script("return Array.from(document.querySelectorAll('[role=dialog] input[type=checkbox]')).some(e=>e.checked)")
        driver.fill(driver.field("名称", dialog), "居家日")
        snapshot("allocation-copy.png")
        driver.button("保存", dialog)
        driver.wait(lambda: driver.script("return !document.querySelector('[role=dialog]') && document.querySelectorAll('.row-title').length === 2"))
        driver.script("location.hash='/time?date=2026-04-09'")
        driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('h3')).some(e=>e.textContent === '办公室日')"), "original day retains the office allocation")
        driver.script("location.hash='/todos?todo=native-report'")
        task_total = driver.wait(lambda: driver.element('[data-todo-id="native-report"] .todo-time-link'), "archived native to-do selected after import")
        driver.click(task_total)
        driver.wait(lambda: driver.script("return document.querySelectorAll('.task-session').length === 2 && document.querySelector('.task-time-summary .stat-value')?.textContent === '1 小时'"), "all recorded sessions of one native to-do")
        driver.click(driver.element("#todo-time-native-first"))
        driver.wait(lambda: driver.script("return document.querySelector('h1')?.textContent === '校对第一页'"))
        driver.click(driver.element(".back-link"))
        driver.wait(lambda: driver.script("return document.activeElement?.id === 'todo-time-native-first'"), "older session focus on return")
        snapshot("task-time.png")
        driver.click(driver.element(".back-link"))
        driver.wait(lambda: driver.script("return document.activeElement?.closest('[data-todo-id]')?.dataset.todoId === 'native-report'"), "return to archived native to-do")
        driver.script("location.hash='/time/records/precision-test'")
        driver.button("编辑")
        driver.fill(driver.field("名称", dialog), "更正后的夜间记录")
        driver.button("保存", dialog)
        driver.wait(lambda: driver.script("return document.querySelector('h1')?.textContent === '更正后的夜间记录'"))
        driver.script("window.precisionReloadPending=true; location.reload()")
        detail = driver.wait(lambda: driver.script(
            "return !window.precisionReloadPending && document.querySelector('h1')?.textContent === '更正后的夜间记录' && document.querySelector('.detail-grid')?.textContent"
        ), "precise record in the new document")
        assert all(part in detail for part in ["01:15:05.123", "01:15:35.456", "30.333", "GMT-5"]), detail
        snapshot("exact-record.png")
        driver.script("location.hash='/more/categories'")
        picker = driver.field("新建内容的默认类别")
        driver.script("arguments[0].value='study'; arguments[0].dispatchEvent(new Event('change',{bubbles:true}))", picker)
        driver.wait(lambda: driver.script("return document.querySelector('.default-category select')?.value === 'study' && !document.querySelector('.default-category select').disabled"), "saved category preference")
        driver.script("location.hash='/todos'")
        driver.wait(lambda: driver.script("return Boolean(document.querySelector('.quick-capture input'))"))
        driver.fill(driver.element(".quick-capture input"), "使用默认类别")
        driver.button("添加待办", "document.querySelector('.quick-capture')")
        driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('.list-row')).some(row => row.textContent.includes('使用默认类别') && row.querySelector('.category-badge')?.textContent === '学习')"), "native quick capture uses the new category")
        driver.button("记录行动")
        driver.fill(driver.field("名称", dialog), "回拨区间")
        end_field = driver.field("结束时间", dialog)
        driver.script("arguments[0].value='2026-11-01T02:15'; arguments[0].dispatchEvent(new Event('input',{bubbles:true}))", end_field)
        driver.fill(driver.element("[role=dialog] input[type=number]"), "45")
        driver.button("保存", dialog)
        driver.wait(lambda: driver.script("return !document.querySelector('[role=dialog]')"))
        driver.script("location.hash='/time?date=2026-11-01'")
        link = driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('.compact-record-link')).find(item=>item.textContent.includes('回拨区间'))"), "record created across the repeated hour")
        driver.click(link)
        interval = driver.wait(lambda: driver.script("return document.querySelector('.detail-grid')?.textContent"))
        assert all(part in interval for part in ["01:30:00", "02:15:00", "45 分钟", "GMT-5"]), interval
        driver.script("location.hash='/history?since=2026-11-01&until=2026-11-01&source=record'")
        old_row = driver.wait(lambda: driver.script("return Array.from(document.querySelectorAll('.activity-row')).find(row => row.textContent.includes('回拨区间'))"), "workday date range")
        driver.click(old_row)
        driver.wait(lambda: driver.script("return document.querySelector('h1')?.textContent === '回拨区间'"))
        driver.click(driver.element(".back-link"))
        driver.wait(lambda: driver.script("return document.activeElement?.classList.contains('activity-row') && document.activeElement.textContent.includes('回拨区间')"), "date-filtered history restores the original row")
        assert driver.script("return Array.from(document.querySelectorAll('.history-dates input')).map(input => input.value)") == ["2026-11-01", "2026-11-01"]
        report = {"application": str(application.relative_to(ROOT)), "applicationSha256": hashlib.sha256(application.read_bytes()).hexdigest(), "version": (ROOT / "VERSION").read_text().strip(), "features": features, "deniedWrite": rejection, "checks": ["actual Tauri startup", "historical day navigation and recording", "action history opens a completed to-do", "weekly review traces completion to source", "daily review opens untimed completion and restores focus", "native deadline reminder and read state", "snooze persists across reload and resume restores unread", "schedule a specific local reminder for tomorrow and retain the original deadline", "check-in credited from unified recording", "precise record edit survives a native reload", "category preference reaches quick capture", "typed elapsed time across a repeated hour", "date-filtered action history restores the source row", "multi-day to-do time opens and restores its older linked session", "plan tree opens untimed task progress from keyboard and restores focus", "calendar month opens its day and restores keyboard focus", "unified recording chooses a same-name task by group and saves untimed progress", "reuse a recent independent commute on another day with its own duration", "derive an independent allocation while retaining the original day and precise targets", "monthly category opens its clipped cross-month source and restores keyboard focus", "review six completed habit weeks and reach the original untimed plan evidence", "home deadline queue includes snoozed work and returns to its original item", "find a folded same-name plan item by its group and locate it in the tree", "weekly plan review opens original untimed progress and restores evidence focus", "reschedule an overdue item from its reminder, reload and verify the due queue", "native origin capabilities", "main-window CSP rejects inline script injection", "IndexedDB capture and reload", "unselected path write denied", "real GTK save dialog and scoped file write", "export payload and SHA-256", "native archive import", "backup restore", "pre-import copy survives subsequent edits, reload and rolling restore", "native decorative worker", "More management hierarchy", "native glass material and advanced settings persisted", "durability across native process restart"]}
        (output / "result.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
        print("Tauri desktop smoke passed:", ", ".join(report["checks"]), flush=True)

if __name__ == "__main__":
    main()
