import os
from tempfile import TemporaryDirectory
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as api, TemporaryDirectory() as folder:
    root=Path(folder)
    (root/'api.ts').write_text('export function total(a: number) { return a; }')
    (root/'cart.js').write_text('function checkout(){ return total(3); }')
    (root/'ignore.txt').write_text('function noise(){ total(99); }')
    browser=api.chromium.launch(executable_path=os.getenv("CHROME"))
    for src in ('extension/web/index.html','code-doctor.html'):
        for width in (1440,360):
            page=browser.new_page(viewport={'width':width,'height':1020})
            page.set_default_timeout(3000)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
            page.goto(Path(src).resolve().as_uri())
            page.click('#impactTab')
            assert page.locator('#summary strong').all_text_contents()==['6','6','2','0']
            page.fill('#arity','2')
            assert 'Services/Report.cs:2' in page.inner_text('#plan')
            assert page.locator('.trail button').all_text_contents()==['dashboardTest','showDashboard','loadCard','Summary','BuildReport','ReadAttendance','dbo.AttendanceSummary','dbo.Attendance']
            if os.getenv('SNAP') and src=='code-doctor.html':
                page.screenshot(path=f'/tmp/lens{width}.png')
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            page.click('#plan button')
            assert 'repo.ReadAttendance' in page.inner_text('#evidence')
            with page.expect_download() as dl:
                page.click('#export')
            report=dl.value.path().read_text()
            assert 'dbo.AttendanceSummary' in report and 'MorningTest' in report
            assert 'return repo' not in report
            page.fill('#find','nothinghere')
            assert page.is_disabled('#export')
            page.fill('#find','Summary')
            page.click('#language')
            assert 'बदलाव' in page.inner_text('#lens')
            page.click('#language')
            page.set_input_files('#folder',root)
            page.get_by_text('Local project',exact=False).first.wait_for()
            assert page.locator('#summary strong').all_text_contents()==['1','1','0','0']
            page.fill('#arity','2')
            assert 'cart.js:1' in page.inner_text('#plan')
            page.click('#debugTab')
            assert page.is_visible('#code')
            page.click('#impactTab')
            assert 'cart.js:1' in page.inner_text('#plan')
            assert not errors,errors
            print(src,width,'passed')
            page.close()
    browser.close()
