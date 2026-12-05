"""Run with Python playwright and Chromium installed. No external traffic required."""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
import os, json
root=Path(__file__).resolve().parents[1]; ext=str(root/'dist/extension')
with TemporaryDirectory() as profile, sync_playwright() as p:
    ctx=p.chromium.launch_persistent_context(profile,executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),headless=os.getenv('HEADLESS','1')!='0',ignore_default_args=['--disable-extensions'],args=['--no-sandbox',f'--disable-extensions-except={ext}',f'--load-extension={ext}'])
    worker=ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event('serviceworker',timeout=15000)
    extension_id=worker.url.split('/')[2]
    page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'chrome-extension://{extension_id}/options.html');expect(page.locator('#count')).to_have_text('12');expect(page.locator('#query')).to_be_enabled()
    page.locator('#query').fill('youtube,com');expect(page.locator('#result')).to_contain_text('https://youtube.com/')
    page.locator('#query').fill('유튜');expect(page.locator('#result')).to_contain_text('https://www.youtube.com/')
    page.locator('#query').fill('유튜브 음악 추천');expect(page.locator('#result')).to_have_text('기본 검색 엔진에서 검색')
    page.locator('#query').fill('javascript:alert(1)');expect(page.locator('#result')).to_contain_text('지원하지 않는')
    page.locator('#alias-name').fill('내블로그');page.locator('#alias-url').fill('https://example.com/blog');page.locator('#save').click();expect(page.locator('#count')).to_have_text('13');expect(page.locator('#status')).to_contain_text('저장')
    page.reload();expect(page.locator('#count')).to_have_text('13');page.locator('#query').fill('내블로그');expect(page.locator('#result')).to_contain_text('https://example.com/blog')
    page.get_by_role('button',name='내블로그 수정').click();page.locator('#alias-url').fill('https://example.com/new');page.locator('#save').click();expect(page.locator('#result')).to_contain_text('https://example.com/new')
    with page.expect_download() as download_info: page.locator('#export').click()
    download=download_info.value;assert any(a['name']=='내블로그' and a['url']=='https://example.com/new' for a in json.loads(Path(download.path()).read_text()))
    page.get_by_role('button',name='내블로그 삭제').click();expect(page.locator('#count')).to_have_text('12')
    page.locator('#import').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'[{"name":"bad","url":"javascript:alert(1)"}]'});expect(page.locator('#status')).to_contain_text('http');expect(page.locator('#count')).to_have_text('12')
    page.on('dialog',lambda d:d.accept());page.locator('#import').set_input_files({'name':'ok.json','mimeType':'application/json','buffer':b'[{"name":"demo","url":"https://example.com/"}]'});expect(page.locator('#count')).to_have_text('1')
    page.locator('#restore').click();expect(page.locator('#count')).to_have_text('12')
    page.locator('#query').fill('유');page.locator('#query').press('ArrowDown');assert page.locator('#query').get_attribute('aria-activedescendant')=='match-0'
    page.screenshot(path=str(root/'docs/options-smoke.png'),full_page=True)
    popup=ctx.new_page();popup.on('pageerror',lambda e:errors.append(str(e)));popup.set_viewport_size({'width':380,'height':560});popup.goto(f'chrome-extension://{extension_id}/popup.html');expect(popup.locator('#query')).to_be_enabled();popup.locator('#query').fill('youtube,com');expect(popup.locator('#result')).to_contain_text('https://youtube.com/');popup.screenshot(path=str(root/'docs/popup-smoke.png'),full_page=True)
    ctx.route('https://www.naver.com/',lambda route:route.fulfill(status=200,content_type='text/html',body='<title>Navigation test</title>'))
    page.locator('#query').fill('네이버')
    with ctx.expect_page() as new: page.locator('#launch button').click()
    expect(new.value).to_have_url('https://www.naver.com/')
    assert not errors,errors
    print('PASS: MV3 worker loaded; options/popup, alias CRUD, persistence, import/export, keyboard selection, direct navigation, no page errors')
    ctx.close()
