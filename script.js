// Студія «Перший комміт»: сценарії сайту (без сторонніх бібліотек).
// Кожен блок працює лише на тій сторінці, де є відповідний елемент.

// ---------- тема оформлення: вибір зберігається в браузері ----------
(function theme() {
  const button = document.querySelector('.theme-toggle');
  let saved = null;
  try { saved = localStorage.getItem('pc-theme'); } catch (e) { /* сховище недоступне */ }
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  function apply(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    button.setAttribute('aria-pressed', String(dark));
    button.textContent = dark ? '☀ Світла' : '☾ Темна';
    button.setAttribute('aria-label', dark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему');
  }

  apply(saved ? saved === 'dark' : prefersDark);
  button.addEventListener('click', function () {
    const dark = document.documentElement.dataset.theme !== 'dark';
    apply(dark);
    try { localStorage.setItem('pc-theme', dark ? 'dark' : 'light'); } catch (e) { /* не збережеться, але працює */ }
  });
})();

// ---------- меню на вузьких екранах ----------
(function menu() {
  const button = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  button.addEventListener('click', function () {
    const open = nav.classList.toggle('is-open');
    button.setAttribute('aria-expanded', String(open));
  });
})();

// ---------- задача з підказками (головна сторінка) ----------
(function quiz() {
  const box = document.querySelector('[data-quiz]');
  if (!box) return;
  const feedback = box.querySelector('[data-feedback]');
  const correct = '10';
  // на кожну неправильну відповідь своя підказка: вона вказує, де шукати помилку, але не називає результат
  const hints = {
    '15': 'Підказка: перевірте, які числа видає range(1, 5). Чи входить до них 5?',
    '4': 'Підказка: змінна total не замінюється числом i, а щоразу збільшується на нього. Простежте її значення після кожного кроку.',
    '1234': 'Підказка: подивіться на відступ у рядку з print. Скільки разів виконається ця команда?',
  };
  let attempts = 0;

  box.querySelectorAll('[data-answer]').forEach(function (button) {
    button.addEventListener('click', function () {
      if (button.dataset.answer === correct) {
        button.classList.add('is-right');
        feedback.textContent = attempts === 0
          ? 'Правильно з першої спроби: 1 + 2 + 3 + 4 = 10.'
          : 'Правильно: 1 + 2 + 3 + 4 = 10. Ви знайшли відповідь самі, підказка лише показала, куди дивитися.';
        box.querySelectorAll('[data-answer]').forEach(function (b) { b.disabled = true; });
      } else {
        attempts += 1;
        button.classList.add('is-wrong');
        button.disabled = true;
        feedback.textContent = hints[button.dataset.answer];
      }
    });
  });
})();

// ---------- калькулятор вартості (сторінка «Продукція») ----------
(function calculator() {
  const form = document.querySelector('[data-calc]');
  if (!form) return;
  const result = form.querySelector('[data-result]');
  const money = new Intl.NumberFormat('uk-UA');

  function update() {
    const price = Number(form.course.value);
    const months = Math.min(12, Math.max(1, Number(form.months.value) || 1));
    const discount = form.sibling.checked ? 0.9 : 1;
    const total = Math.round(price * months * discount);
    result.textContent = 'Вартість: ' + money.format(total) + ' грн за ' + months + ' міс.'
      + (form.sibling.checked ? ' (зі знижкою 10 %)' : '');
  }

  form.addEventListener('input', update);
  form.addEventListener('submit', function (event) { event.preventDefault(); });
  update();
})();

// ---------- презентація ----------
(function deck() {
  const box = document.querySelector('[data-deck]');
  if (!box) return;
  const slides = Array.from(box.querySelectorAll('[data-slide]'));
  const dots = box.querySelector('[data-dots]');
  const auto = box.querySelector('[data-auto]');
  let current = 0;
  let timer = null;

  slides.forEach(function (slide, i) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
    dot.addEventListener('click', function () { show(i); });
    dots.appendChild(dot);
  });

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach(function (slide, i) { slide.classList.toggle('is-active', i === current); });
    Array.from(dots.children).forEach(function (dot, i) { dot.setAttribute('aria-current', String(i === current)); });
  }

  box.querySelector('[data-prev]').addEventListener('click', function () { show(current - 1); });
  box.querySelector('[data-next]').addEventListener('click', function () { show(current + 1); });
  box.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
  auto.addEventListener('click', function () {
    const on = timer === null;
    auto.setAttribute('aria-pressed', String(on));
    auto.textContent = on ? 'Зупинити' : 'Автопоказ';
    if (on) {
      timer = setInterval(function () { show(current + 1); }, 4000);
    } else {
      clearInterval(timer);
      timer = null;
    }
  });
  show(0);
})();

// ---------- форма заявки (сторінка «Контакти»): перевірка без надсилання ----------
(function signup() {
  const form = document.querySelector('[data-signup]');
  if (!form) return;
  const status = form.querySelector('[data-status]');

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    status.className = 'form__status is-error';
    if (name.length < 2) {
      status.textContent = 'Вкажіть, будь ласка, ім\'я.';
      form.name.focus();
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      status.textContent = 'Перевірте адресу електронної пошти: вона має містити @ і крапку.';
      form.email.focus();
    } else {
      status.className = 'form__status is-ok';
      status.textContent = 'Дякуємо, ' + name + '! Заявку для учня ' + form.grade.value
        + ' класу перевірено. Це навчальний сайт, тому дані нікуди не надсилаються.';
      form.reset();
    }
  });
})();
