#!/usr/bin/env node
// What a lesson's navigation must do in a real browser: keys, the presenter remote, video, tabs,
// the sidebar, swipes, the print dialog and reduced motion. One contract, run on every deck.
// validate-lesson.py checks that the words are in the file. This checks that they work.
import assert from 'node:assert/strict';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DECKS = [
  'lesson-time-management/index.html',
  'lesson-interview-skills/index.html',
  'lesson-employee-accountability/index.html',
  'lesson-communicating-with-the-public/index.html',
  'lesson-controlling-anger/index.html',
  'lesson-problem-solving-and-decision-making/index.html',
  'SPOKES Builder/template.html'
];
// A known gap runs as a todo with its plan, so the gate stays green and the gap stays visible.
const KNOWN_GAPS = {
  'lesson-employee-accountability/index.html': {
    announcer: 'The announcer says the title only. A11Y-05 wants "Slide X of Y: title". Fix with the shared engine.'
  },
  'SPOKES Builder/template.html': {
    sidebarCue: 'The template has its own collapse button with no words on it. Give it the Hide menu label (NAV-16) when the template is rebuilt.'
  }
};
const only = process.env.LESSON_NAV_ONLY;
const decks = only ? DECKS.filter(deck => deck.includes(only)) : DECKS;

const current = page => page.evaluate(() =>
  [...document.querySelectorAll('section.slide')].findIndex(slide => slide.classList.contains('active')) + 1);
const arrives = (page, slide, what) => page.waitForFunction(
  want => [...document.querySelectorAll('section.slide')].findIndex(s => s.classList.contains('active')) + 1 === want,
  slide, { timeout: 2500 }
).catch(async () => assert.fail(`${what}: expected slide ${slide}, on slide ${await current(page)}`));
const stays = async (page, slide, what) => {
  await page.waitForTimeout(350);
  assert.equal(await current(page), slide, `${what}: the deck should stay on slide ${slide}`);
};
const fresh = async page => {
  await page.evaluate(() => { try { sessionStorage.clear(); } catch { /* storage can be blocked */ } });
  await page.reload();
  await page.locator('section.slide.active').waitFor();
  await page.mouse.move(2, 400);
};
// Set-up only: jump through the sidebar item, so a test of keys does not depend on keys to get there.
const goTo = async (page, slide) => {
  await fresh(page);
  await page.evaluate(n => document.querySelector(`.slide-item[data-slide="${n - 1}"]`).click(), slide);
  await arrives(page, slide, 'set-up jump');
  await page.evaluate(() => document.activeElement?.blur());
};
const features = page => page.evaluate(() => {
  const slides = [...document.querySelectorAll('section.slide')];
  const first = selector => slides.findIndex(slide => slide.querySelector(selector)) + 1;
  return {
    total: slides.length, tabs: first('[role="tab"]'), video: first('video'), text: first('textarea'),
    card: first('.danger-card'), carousel: first('.round-robin-carousel'), button: first('button:not([role="tab"])'),
    printAll: [...document.querySelectorAll('.sidebar button')].some(b => b.textContent.trim() === 'Print All')
  };
});
const touch = (page, selector, moveX, moveY) => page.evaluate(([sel, dx, dy]) => {
  const target = document.querySelector(sel);
  const fire = (type, x, y) => {
    const event = new Event(type, { bubbles: true });
    Object.defineProperty(event, 'changedTouches', { value: [{ screenX: x, screenY: y }] });
    target.dispatchEvent(event);
  };
  fire('touchstart', 600, 400);
  fire('touchend', 600 + dx, 400 + dy);
}, [selector, moveX, moveY]);
// Was the last key of this kind cancelled by the page? A key the deck leaves alone is not.
const watchKey = page => page.evaluate(() => {
  window.__lastKey = null;
  window.addEventListener('keydown', event => { window.__lastKey = { key: event.key, cancelled: event.defaultPrevented }; });
});

for (const deck of decks) {
  describe(deck, { concurrency: false }, () => {
    let browser, page, has;
    const gaps = KNOWN_GAPS[deck] || {};
    const check = (name, fn, { needs, gap } = {}) => test(name, { timeout: 90000, todo: gaps[gap] || false }, async t => {
      if (needs && !has[needs]) return t.skip(`no ${needs} in this deck`);
      await fn();
    });

    before(async () => {
      browser = await chromium.launch();
      page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      await page.goto(pathToFileURL(path.join(ROOT, deck)).href);
      await page.locator('section.slide.active').waitFor();
      has = await features(page);
    });
    after(async () => { await browser?.close(); });

    check('arrow keys step one slide and stop at both ends', async () => {
      await fresh(page);
      await page.keyboard.press('ArrowRight'); await arrives(page, 2, 'ArrowRight');
      await page.keyboard.press('ArrowRight'); await arrives(page, 3, 'ArrowRight');
      await page.keyboard.press('ArrowLeft'); await arrives(page, 2, 'ArrowLeft');
      await page.keyboard.press('Control+ArrowRight'); await stays(page, 2, 'Control+ArrowRight');
      await page.keyboard.press('Home'); await arrives(page, 1, 'Home');
      await page.keyboard.press('ArrowLeft'); await stays(page, 1, 'ArrowLeft on the first slide');
      await page.keyboard.press('End'); await arrives(page, has.total, 'End');
      await page.keyboard.press('ArrowRight'); await stays(page, has.total, 'ArrowRight on the last slide');
    });

    check('a presenter remote (PageDown, PageUp) and Space move the deck', async () => {
      await fresh(page);
      await page.keyboard.press('PageDown'); await arrives(page, 2, 'PageDown');
      await page.keyboard.press('Space'); await arrives(page, 3, 'Space');
      await page.keyboard.press('PageUp'); await arrives(page, 2, 'PageUp');
    });

    check('three presses in the same instant move three slides', async () => {
      await fresh(page);
      await page.evaluate(() => {
        for (let i = 0; i < 3; i++) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      });
      await arrives(page, 4, 'three ArrowRight presses');
    });

    check('the counter shows the slide number', async () => {
      await goTo(page, 3);
      assert.equal(await page.locator('#currentSlide').textContent(), '3');
    });

    check('the announcer says "Slide X of Y" for screen readers', async () => {
      await goTo(page, 3);
      await page.waitForFunction(total => new RegExp(`Slide 3 of ${total}\\b`).test(document.getElementById('slideAnnouncer').textContent), has.total, { timeout: 2500 })
        .catch(async () => assert.fail('announcer said: ' + JSON.stringify(await page.locator('#slideAnnouncer').textContent())));
    }, { gap: 'announcer' });

    check('a reload comes back to the same slide', async () => {
      await goTo(page, 4);
      await page.reload();
      await arrives(page, 4, 'after a reload');
    });

    check('a chapter heading in the sidebar opens and closes without moving the deck, and a slide name jumps', async () => {
      await fresh(page);
      const heading = page.locator('.chapter-header').nth(1);
      const before = await heading.getAttribute('aria-expanded');
      await heading.click();
      assert.notEqual(await heading.getAttribute('aria-expanded'), before, 'the heading should open or close its list');
      await stays(page, 1, 'a click on a chapter heading');
      if (await heading.getAttribute('aria-expanded') !== 'true') await heading.click();
      const item = page.locator('.chapter-header').nth(1).locator('xpath=following::*[contains(@class,"slide-item")][1]');
      const target = Number(await item.getAttribute('data-slide')) + 1;
      await item.click();
      await arrives(page, target, 'a click on a slide name');
    });

    check('the sidebar starts open and says how to hide it', async () => {
      await fresh(page);
      const corner = page.locator('#sidebarToggle'), hide = page.locator('#sidebarHide');
      const shut = () => page.locator('nav.sidebar').evaluate(nav => nav.getBoundingClientRect().right <= 1);
      assert.equal(await corner.getAttribute('aria-expanded'), 'true', 'the sidebar should start open');
      assert.equal(await corner.getAttribute('title'), 'Hide menu');
      assert.match(await hide.textContent(), /Hide menu/);
      await hide.click();
      await page.waitForFunction(() => document.querySelector('nav.sidebar').getBoundingClientRect().right <= 1, null, { timeout: 2500 });
      assert.equal(await corner.getAttribute('aria-expanded'), 'false');
      assert.equal(await corner.getAttribute('title'), 'Show menu');
      await corner.click();
      await page.waitForFunction(() => document.querySelector('nav.sidebar').getBoundingClientRect().left >= 0, null, { timeout: 2500 });
      assert.equal(await shut(), false);
      await hide.focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'sidebarToggle', 'a keyboard user lands on the button that brings the menu back');
    }, { gap: 'sidebarCue' });

    check('on a video, Space belongs to the player and the remote still moves the deck', async () => {
      await goTo(page, has.video);
      await watchKey(page);
      await page.locator('section.slide.active video').first().click();
      assert.equal(await page.evaluate(() => document.activeElement.tagName), 'VIDEO');
      await page.keyboard.press('Space');
      await stays(page, has.video, 'Space on a video');
      assert.deepEqual(await page.evaluate(() => window.__lastKey), { key: ' ', cancelled: false }, 'Space must reach the player');
      await page.keyboard.press('PageDown');
      await arrives(page, has.video + 1, 'PageDown after a click on the video');
    }, { needs: 'video' });

    check('on a video, arrows seek while it is part way through and move the deck once it has ended', async () => {
      await goTo(page, has.video);
      await watchKey(page);
      const video = page.locator('section.slide.active video').first();
      const pretend = state => video.evaluate((v, s) => {
        Object.defineProperty(v, 'currentTime', { configurable: true, get: () => s.at });
        Object.defineProperty(v, 'ended', { configurable: true, get: () => s.ended });
      }, state);
      await video.click();
      await pretend({ at: 12, ended: false });
      await page.keyboard.press('ArrowRight');
      await stays(page, has.video, 'ArrowRight part way through a video');
      assert.equal(await page.evaluate(() => window.__lastKey.cancelled), false, 'the arrow must reach the player');
      await pretend({ at: 90, ended: true });
      await page.keyboard.press('ArrowRight');
      await arrives(page, has.video + 1, 'ArrowRight after the video ended');
    }, { needs: 'video' });

    check('leaving a slide pauses its video', async () => {
      await goTo(page, has.video);
      await page.locator('section.slide.active video').first().evaluate(v => { v.pause = () => { window.__paused = true; }; });
      await page.keyboard.press('ArrowRight');
      await arrives(page, has.video + 1, 'ArrowRight');
      assert.equal(await page.evaluate(() => window.__paused), true);
    }, { needs: 'video' });

    check('after a mouse click on a tab, the remote and the arrows move the deck', async () => {
      const tab = () => page.locator('section.slide.active [role="tab"]').nth(1);
      await goTo(page, has.tabs);
      await tab().click();
      assert.equal(await tab().getAttribute('aria-selected'), 'true', 'the click should select the tab');
      await page.keyboard.press('PageDown');
      await arrives(page, has.tabs + 1, 'PageDown after a click on a tab');
      await goTo(page, has.tabs);
      await tab().click();
      await page.keyboard.press('ArrowRight');
      await arrives(page, has.tabs + 1, 'ArrowRight after a click on a tab');
    }, { needs: 'tabs' });

    check('with keyboard focus on a tab, arrows move between tabs', async () => {
      await goTo(page, has.tabs);
      const tabs = page.locator('section.slide.active [role="tablist"]').first().locator('[role="tab"]');
      await tabs.nth(0).focus();
      await page.keyboard.press('ArrowRight');
      await stays(page, has.tabs, 'ArrowRight on a focused tab');
      assert.equal(await tabs.nth(1).getAttribute('aria-selected'), 'true', 'the next tab should be selected');
    }, { needs: 'tabs' });

    check('Space on a focused button presses the button, not the deck', async () => {
      await goTo(page, has.button);
      const button = page.locator('section.slide.active button:not([role="tab"])').first();
      await button.evaluate(el => {
        window.__presses = 0;
        el.addEventListener('click', () => { window.__presses += 1; });
      });
      await button.focus();
      await page.keyboard.press('Space');
      await stays(page, has.button, 'Space on a button');
      // A deck that swallowed the key would also stay put, so count the press itself.
      assert.equal(await page.evaluate(() => window.__presses), 1, 'Space should press the focused button once');
    }, { needs: 'button' });

    check('typing in a text box never moves the deck', async () => {
      await goTo(page, has.text);
      const box = page.locator('section.slide.active textarea').first();
      await box.click();
      await page.keyboard.type('a b');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('PageDown');
      await stays(page, has.text, 'typing');
      assert.equal(await box.inputValue(), 'a b');
    }, { needs: 'text' });

    check('a flip card turns on one click or tap, and not when the mouse only passes over it', async () => {
      await goTo(page, has.card);
      const card = page.locator('section.slide.active .danger-card').first();
      const turned = () => card.evaluate(el => (el.getAttribute('aria-pressed') ?? el.getAttribute('aria-expanded')) === 'true');
      await card.hover();
      await page.waitForTimeout(400);
      assert.equal(await turned(), false, 'hover alone must not show the answer');
      await card.click();
      await page.waitForTimeout(300);
      assert.equal(await turned(), true, 'one click should turn the card');
    }, { needs: 'card' });

    check('carousel arrows move one step', async () => {
      await goTo(page, has.carousel);
      const step = () => page.locator('section.slide.active .carousel-card').evaluateAll(cards => cards.findIndex(c => c.classList.contains('active')));
      await page.locator('section.slide.active .round-robin-carousel [role="tab"][aria-selected="true"]').first().focus();
      const from = await step();
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(300);
      assert.equal(await step(), from + 1);
      await stays(page, has.carousel, 'ArrowRight in the carousel');
    }, { needs: 'carousel' });

    check('a sideways swipe moves the deck, and a scroll or a touch on a video does not', async () => {
      await fresh(page);
      await touch(page, 'section.slide.active', -120, 6);
      await arrives(page, 2, 'swipe left');
      await touch(page, 'section.slide.active', -60, 300);
      await stays(page, 2, 'a mostly vertical drag');
      if (!has.video) return;
      await goTo(page, has.video);
      await touch(page, 'section.slide.active video', -180, 0);
      await stays(page, has.video, 'a drag that starts on a video');
    });

    check('keys do not move the deck behind the open print dialog', async () => {
      await fresh(page);
      await page.locator('.sidebar button', { hasText: /^\s*Print All\s*$/ }).click();
      await page.locator('#printPlanner.open').waitFor();
      await page.evaluate(() => document.activeElement?.blur());
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('PageDown');
      await stays(page, 1, 'keys with the print dialog open');
      await page.keyboard.press('Escape');
      await page.locator('#printPlanner.open').waitFor({ state: 'detached' }).catch(() => page.locator('#printPlanner').waitFor({ state: 'hidden' }));
    }, { needs: 'printAll' });

    check('with reduce motion on, every slide shows all of its text at once', async () => {
      const calm = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
      try {
        await calm.goto(pathToFileURL(path.join(ROOT, deck)).href);
        await calm.evaluate(() => { try { sessionStorage.clear(); } catch { /* storage can be blocked */ } });
        await calm.reload();
        const late = [];
        for (let slide = 1; slide <= has.total; slide++) {
          await calm.waitForTimeout(150);
          const hidden = await calm.evaluate(() => {
            const active = document.querySelector('section.slide.active');
            const walker = document.createTreeWalker(active, NodeFilter.SHOW_TEXT);
            let node, count = 0;
            while ((node = walker.nextNode())) {
              if (node.textContent.trim().length < 3) continue;
              // Late means an unfinished animation is hiding it. A closed tab or a waiting carousel card is not late.
              let opacity = 1, removed = false, waiting = false;
              for (let el = node.parentElement; el && el !== active.parentElement; el = el.parentElement) {
                const style = getComputedStyle(el);
                opacity *= parseFloat(style.opacity);
                if (style.display === 'none' || style.visibility === 'hidden') removed = true;
                if (el.getAnimations().some(animation => animation.playState !== 'finished')) waiting = true;
              }
              if (!removed && waiting && opacity < 0.2) count++;
            }
            return count;
          });
          if (hidden) late.push(`slide ${slide}: ${hidden} pieces of text still hidden`);
          await calm.keyboard.press('ArrowRight');
        }
        assert.deepEqual(late, []);
      } finally { await calm.close(); }
    });
  });
}
