/* ============================================================
   파이로소프트 AI 바이브 코딩 강의 랜딩페이지 - 동작 스크립트
   원칙: 고연령층 대상이므로 화려한 연출 없이 은은한 fade-in만.
        움직임 최소화 설정을 켠 사용자에게는 애니메이션을 끕니다.
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1. 스크롤에 따른 은은한 등장 ───────────────────────── */
  var revealTargets = document.querySelectorAll('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    // 움직임 최소화 설정이거나 지원하지 않는 브라우저면 즉시 모두 보여줍니다
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target); // 한 번만 실행 (튀는 느낌 방지)
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ── 2. 헤더 그림자 + 모바일 하단 고정 버튼 표시 ─────────── */
  var header = document.getElementById('siteHeader');
  var stickyCta = document.getElementById('stickyCta');
  var contactSection = document.getElementById('contact');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;

    // 조금이라도 내려가면 헤더에 경계선을 줍니다
    if (header) header.classList.toggle('is-stuck', y > 12);

    // 히어로를 지나면 하단 고정 버튼을 올립니다.
    // 단, 문의 섹션 안에 들어오면 버튼이 폼을 가리므로 다시 내립니다.
    if (stickyCta) {
      var passedHero = y > window.innerHeight * 0.7;
      var inContact = false;
      if (contactSection) {
        var rect = contactSection.getBoundingClientRect();
        inContact = rect.top < window.innerHeight * 0.85;
      }
      stickyCta.classList.toggle('is-visible', passedHero && !inContact);
    }

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  /* ── 3. 연락처 입력 도우미 ─────────────────────────────────
     숫자만 입력해도 010-1234-5678 형태로 자동 정리해 줍니다.
     (고연령층 사용자가 하이픈을 직접 넣지 않아도 되도록)               */
  var phone = document.getElementById('f-phone');
  if (phone) {
    phone.addEventListener('input', function () {
      var digits = phone.value.replace(/\D/g, '').slice(0, 11);
      var out = digits;
      if (digits.length > 3 && digits.length <= 7) {
        out = digits.slice(0, 3) + '-' + digits.slice(3);
      } else if (digits.length > 7) {
        out = digits.slice(0, 3) + '-' + digits.slice(3, 7) + '-' + digits.slice(7);
      }
      phone.value = out;
    });
  }

  /* ── 4. 문의 폼 ────────────────────────────────────────────
     ⚠️ 전송 방식(카카오톡 채널 / 구글폼 / 이메일 등)이 아직 정해지지
     않았습니다. 지금은 화면과 입력 검사만 동작하고, 실제 전송은
     의도적으로 비워 두었습니다. 연결 방식이 정해지면 아래
     TODO 자리에 전송 코드를 넣으면 됩니다.                        */
  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');

  if (form && status) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = document.getElementById('f-name');
      var tel = document.getElementById('f-phone');

      // 이전 오류 표시를 지웁니다
      [name, tel].forEach(function (el) { el.removeAttribute('aria-invalid'); });
      status.classList.remove('is-error');

      // 필수 항목 확인 — 쉬운 말로 안내합니다
      if (!name.value.trim()) {
        status.textContent = '이름을 적어 주세요.';
        status.classList.add('is-error');
        name.setAttribute('aria-invalid', 'true');
        name.focus();
        return;
      }
      if (tel.value.replace(/\D/g, '').length < 9) {
        status.textContent = '연락 받으실 전화번호를 정확히 적어 주세요.';
        status.classList.add('is-error');
        tel.setAttribute('aria-invalid', 'true');
        tel.focus();
        return;
      }

      // TODO: 문의 전송 연결 (카카오톡 채널 / 구글폼 / 이메일 중 확정 후 구현)
      // 지금은 전송하지 않고 안내 문구만 보여 줍니다.
      status.textContent = '입력하신 내용은 확인했습니다. (현재 보내기 기능은 준비 중입니다)';
    });
  }
})();
