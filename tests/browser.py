"""Browser QA. Run after npm run build, with a web server for dist on port 8766."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).parent
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True, executable_path=os.environ.get('CHROMIUM_PATH') or None, args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':900})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8766')
    page.get_by_role('heading',name='Все задачи').wait_for()
    assert page.locator('.task-row').count()==10
    page.screenshot(path=str(ROOT/'desktop.png'))
    # Completed states, modals, inputs, and local persistence.
    page.get_by_label('Поиск задач').fill('мобильную')
    assert page.locator('.task-row').count()==1
    page.get_by_label('Поиск задач').clear()
    page.get_by_label('Фильтр по приоритету').select_option('high')
    assert page.locator('.task-row').count()==3
    page.get_by_label('Фильтр по приоритету').select_option('all')
    page.get_by_role('button',name='Новая задача',exact=False).click()
    page.get_by_label('Название задачи',exact=True).fill('Проверить сборку')
    page.get_by_label('Приоритет',exact=True).select_option('high')
    page.get_by_label('Проект',exact=True).select_option('work')
    page.get_by_role('dialog').get_by_role('button',name='Создать задачу',exact=True).click()
    assert page.get_by_role('button',name='Проверить сборку',exact=True).count()==1
    page.get_by_role('button',name='Закрыть детали').click()
    page.get_by_role('button',name='Выполнить: Проверить сборку',exact=True).click()
    page.reload()
    assert page.get_by_role('button',name='Вернуть в работу: Проверить сборку',exact=True).count()==1
    page.get_by_role('button',name='Проверить сборку',exact=True).click()
    page.get_by_label('Редактировать название').fill('Проверить финальную сборку')
    page.get_by_label('Редактировать название').press('Enter')
    assert page.get_by_role('button',name='Проверить финальную сборку',exact=True).count()==1
    page.screenshot(path=str(ROOT/'detail.png'))
    page.get_by_role('button',name='Удалить задачу',exact=True).click()
    page.get_by_role('button',name='Отменить',exact=True).click()
    assert page.get_by_role('button',name='Проверить финальную сборку',exact=True).count()==1
    page.get_by_role('button',name='Проверить финальную сборку',exact=True).click()
    page.get_by_role('button',name='Удалить задачу',exact=True).click()
    assert page.get_by_role('button',name='Проверить финальную сборку',exact=True).count()==0
    page.reload()
    assert page.get_by_role('button',name='Проверить финальную сборку',exact=True).count()==0
    page.get_by_role('button',name='Светлая тема').click()
    assert not page.locator('html').get_attribute('class')=='dark'
    page.screenshot(path=str(ROOT/'light.png'))
    page.get_by_role('button',name='Тёмная тема').click()
    page.wait_for_timeout(120)
    page.set_viewport_size({'width':390,'height':844})
    page.screenshot(path=str(ROOT/'mobile.png'))
    for width in [320,375,390,520,768,1024,1440,1920]:
        page.set_viewport_size({'width':width,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        assert page.locator('.list-view').evaluate('(el) => el.scrollWidth <= el.clientWidth + 1'),width
    page.set_viewport_size({'width':390,'height':844})
    page.get_by_role('button',name='Открыть меню').click()
    page.locator('.nav-link').filter(has_text='Выполнено').click()
    assert page.locator('.task-row').count()==3
    page.get_by_role('button',name='Открыть меню').click()
    page.locator('.nav-link').filter(has_text='Все задачи').click()
    page.get_by_role('button',name='Удалить примеры').click()
    assert page.locator('.task-row').count()==0
    page.reload()
    assert page.locator('.task-row').count()==0
    assert not errors,errors
    print('PASS desktop/mobile CRUD, status, reload, edit, delete, theme, demo reset, navigation, 8 widths, 0 JS errors')
    browser.close()
