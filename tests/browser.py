from pathlib import Path
import os
from playwright.sync_api import sync_playwright

url=Path(os.getenv("PAGE","extension/web/index.html")).resolve().as_uri()
with sync_playwright() as api:
    b=api.chromium.launch(executable_path=os.environ.get('CHROME'))
    for w in (1440,360):
        p=b.new_page(viewport={"width":w,"height":940})
        errors=[]
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
        p.on("dialog",lambda dialog:dialog.accept())
        p.set_default_timeout(2500)
        p.goto(url)
        def fits():
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        def button(name):
            p.get_by_role('button',name=name,exact=True).click()
        def coach():
            return p.inner_text('#coach')
        fits()
        assert "Line 2" in coach() and not p.locator('#coach pre').count()
        button("Give me a hint")
        assert not p.locator('#coach pre').count()
        if os.environ.get("SNAP"):
            p.screenshot(path=f'/tmp/code{w}.png')
        button("Reveal repair")
        assert "    return a * a" in p.text_content('#coach pre')
        button("Step through repair")
        for i in range(2):
            button("Next step →")
        button("24")
        assert "try again" in coach()
        button("25")
        assert "Correct!" in coach()
        button("Next step →")
        assert "Output · 25" in coach()
        button("← Back")
        assert "a = 5" in coach()
        p.click("#language")
        p.select_option("#level",index=2)
        assert 'तकनीकी जानकारी' in coach()
        fits()
        p.click("#language")
        button("Try a similar bug")
        a=p.input_value("#code")
        p.fill("#code",a.replace("\nreturn","\n    return"))
        p.click("#check")
        assert "Solved independently" in coach()
        p.reload()
        assert "0 / 1" in p.inner_text("#stats")
        for lang in ["javascript","java","csharp","python"]:
            p.select_option("#lang",lang)
            p.click("#example")
            p.click("#check")
            assert p.locator('.error').count()==1
            fits()
        p.click('#setup')
        button("Python package missing")
        button("Give me a hint")
        button("Reveal repair")
        assert 'pip --version' in coach()
        p.fill('#code','<img src=x onerror=alert(1)>')
        p.click('#check')
        assert p.locator('img').count()==0
        assert "Simulation stops" in coach()
        p.fill('#code','IndentationError: expected an indented block')
        p.click('#check')
        assert 'Error message' in coach() and 'Line 1' not in coach()
        button('Practise my top topic')
        assert 'Practice' in p.inner_text('#task')
        p.click('#clear')
        assert p.evaluate("localStorage.getItem('code-doctor-v1')")=="{}"
        assert not errors,errors
        p.close()
        print(w,'passed')
    b.close()
