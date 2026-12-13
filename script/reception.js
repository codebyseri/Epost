/* ==========================================================================
   방문접수소포 예약 — 안내 접기, 주소 입력 보조, 단계 이동과 입력 검사
   ========================================================================== */
const form = document.getElementById("reception-form");

if (form) {
  const steps = [...form.querySelectorAll(".step")];
  const stepperItems = [...form.querySelectorAll(".stepper__item")];
  const prevButton = form.querySelector("[data-prev]");
  const nextButton = form.querySelector("[data-next]");
  const submitButton = form.querySelector("[data-submit]");
  const actions = form.querySelector(".step-actions");
  const agree = document.getElementById("agree");
  const agreeError = document.getElementById("agree-error");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;

  /* ---------- 접수 신청 유의사항 접기/펼치기 ---------- */
  form.querySelectorAll(".guide__toggle").forEach((toggle) => {
    const body = document.getElementById(toggle.getAttribute("aria-controls"));
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", `접수 신청 유의사항 ${open ? "접기" : "펼치기"}`);
      body.hidden = !open;
    };
    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    // 모바일 시안에는 유의사항이 없으므로 접힌 상태로 시작
    if (window.matchMedia("(max-width: 767px)").matches) setOpen(false);
  });

  /* ---------- 숫자만 입력 + 전화번호 칸 자동 이동 ---------- */
  form.querySelectorAll('input[inputmode="numeric"]').forEach((input) => {
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "");
      const max = Number(input.getAttribute("maxlength"));
      if (input.closest(".phone") && max && input.value.length >= max) {
        const inputs = [...input.closest(".phone").querySelectorAll("input")];
        inputs[inputs.indexOf(input) + 1]?.focus();
      }
    });
  });

  /* ---------- 상세주소 없음 ---------- */
  form.querySelectorAll("[data-no-detail]").forEach((checkbox) => {
    const detail = checkbox.closest("[data-address]").querySelector("[data-detail]");
    checkbox.addEventListener("change", () => {
      detail.disabled = checkbox.checked;
      if (checkbox.checked) {
        detail.value = "";
        clearError(detail.closest(".field"));
      }
    });
  });

  /* ---------- 주소찾기 (카카오 우편번호 서비스, 불러오지 못하면 직접 입력) ---------- */
  form.querySelectorAll("[data-address-search]").forEach((button) => {
    const box = button.closest("[data-address]");
    const [zip, address1, address2] = box.querySelectorAll(".input");

    button.addEventListener("click", () => {
      if (window.daum?.Postcode) {
        new window.daum.Postcode({
          oncomplete(data) {
            zip.value = data.zonecode;
            address1.value = data.roadAddress || data.jibunAddress;
            clearError(box.closest(".field"));
            (address2.disabled ? address1 : address2).focus();
          },
        }).open();
      } else {
        zip.focus();
      }
    });
  });

  /* ---------- 방문 희망일: 다음 평일부터 선택 ---------- */
  const visitDate = document.getElementById("visit-date");
  const toISODate = (date) => {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date - offset).toISOString().slice(0, 10);
  };
  const isWeekend = (value) => {
    const day = new Date(`${value}T00:00:00`).getDay();
    return day === 0 || day === 6;
  };

  if (visitDate) {
    const first = new Date();
    do {
      first.setDate(first.getDate() + 1);
    } while (first.getDay() === 0 || first.getDay() === 6);
    visitDate.min = toISODate(first);
  }

  /* ---------- 입력 검사 ---------- */
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // 받침 유무에 따라 을/를 붙이기
  const withObject = (word) => {
    const code = word.charCodeAt(word.length - 1) - 0xac00;
    const hasFinal = code >= 0 && code <= 11171 && code % 28 !== 0;
    return `${word}${hasFinal ? "을" : "를"}`;
  };

  function showError(field, message, targets) {
    clearError(field);
    const error = document.createElement("p");
    error.className = "field-error";
    error.id = `${field.dataset.fieldId}-error`;
    error.textContent = message;
    field.querySelector(".field__control").append(error);
    targets.forEach((target) => {
      target.setAttribute("aria-invalid", "true");
      target.dataset.describedby ??= target.getAttribute("aria-describedby") ?? "";
      target.setAttribute("aria-describedby", `${target.dataset.describedby} ${error.id}`.trim());
    });
  }

  function clearError(field) {
    if (!field) return;
    field.querySelector(".field-error")?.remove();
    field.querySelectorAll("[aria-invalid]").forEach((target) => {
      target.removeAttribute("aria-invalid");
      if (target.dataset.describedby) {
        target.setAttribute("aria-describedby", target.dataset.describedby);
      } else {
        target.removeAttribute("aria-describedby");
      }
    });
  }

  form.querySelectorAll(".field").forEach((field, i) => {
    field.dataset.fieldId = `field-${i + 1}`;
    field.addEventListener("input", () => clearError(field));
    field.addEventListener("change", () => clearError(field));
  });

  function checkPhone(phone, required) {
    const parts = [...phone.querySelectorAll("input")];
    const values = parts.map((input) => input.value.trim());
    const empty = values.every((value) => !value);
    if (empty) return required ? parts : null;
    const [a, b, c] = values;
    const valid = a.length >= 2 && b.length >= 3 && c.length === 4;
    return valid ? null : parts;
  }

  function validateField(field) {
    const label = field.querySelector(".field__label").textContent.trim();

    // 연락처
    const phones = [...field.querySelectorAll("[data-phone]")];
    if (phones.length) {
      for (const phone of phones) {
        const invalid = checkPhone(phone, phone.hasAttribute("data-required"));
        if (invalid) {
          const name = phone.querySelector(".phone__label").textContent;
          const message = invalid.every((input) => !input.value)
            ? `${name} 번호를 입력해주세요.`
            : `${name} 번호를 정확히 입력해주세요.`;
          showError(field, message, invalid);
          return invalid.find((input) => input.value.length < 3) ?? invalid[0];
        }
      }
      return null;
    }

    // 라디오 그룹
    const radios = [...field.querySelectorAll('input[type="radio"]')];
    if (radios.length) {
      if (!radios.some((radio) => radio.checked)) {
        showError(field, `${withObject(label)} 선택해주세요.`, []);
        return radios[0];
      }
      return null;
    }

    const controls = [...field.querySelectorAll(".input")].filter((input) => !input.disabled);

    for (const control of controls) {
      const value = control.value.trim();
      const name = control.placeholder || label;

      if (control.required && !value) {
        const verb = control.tagName === "SELECT" ? "선택" : "입력";
        showError(field, `${withObject(name)} ${verb}해주세요.`, [control]);
        return control;
      }
      if (control.name.endsWith("Zip") && value && !/^\d{5}$/.test(value)) {
        showError(field, "우편번호 5자리를 입력해주세요.", [control]);
        return control;
      }
      if (control.type === "email" && value && !EMAIL.test(value)) {
        showError(field, "이메일 형식을 확인해주세요. (예: name@example.com)", [control]);
        return control;
      }
      if (control === visitDate && value) {
        if (value < visitDate.min) {
          showError(field, "방문 희망일은 다음 평일부터 선택할 수 있어요.", [control]);
          return control;
        }
        if (isWeekend(value)) {
          showError(field, "토요일·일요일은 방문접수가 불가해요. 평일을 선택해주세요.", [control]);
          return control;
        }
      }
    }
    return null;
  }

  function validateStep(index) {
    let firstInvalid = null;

    if (index === 0 && !agree.checked) {
      agreeError.textContent = "우편금지물품·취급제한품목 및 손해배상 안내를 확인하고 체크해주세요.";
      agreeError.hidden = false;
      agree.setAttribute("aria-invalid", "true");
      firstInvalid = agree;
    }

    steps[index].querySelectorAll(".field").forEach((field) => {
      const invalid = validateField(field);
      firstInvalid ??= invalid;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  agree.addEventListener("change", () => {
    if (agree.checked) {
      agreeError.hidden = true;
      agree.removeAttribute("aria-invalid");
    }
  });

  /* ---------- 접수 확인 요약 ---------- */
  const value = (name) => form.elements[name]?.value.trim() ?? "";
  const joinPhone = (prefix) =>
    [1, 2, 3].map((n) => value(`${prefix}${n}`)).filter(Boolean).join("-");
  const address = (prefix) =>
    `(${value(`${prefix}Zip`)}) ${value(`${prefix}Address1`)} ${value(`${prefix}Address2`)}`.trim();
  const selectedText = (name) => {
    const select = form.elements[name];
    return select?.value ? select.options[select.selectedIndex].text : "";
  };
  const checkedValue = (name) => form.querySelector(`input[name="${name}"]:checked`)?.value ?? "";

  function renderSummary() {
    const summary = form.querySelector("[data-summary]");
    const weight = selectedText("itemWeight") + (form.elements.split.checked ? " (분할접수)" : "");
    const price = value("itemPrice") ? `${Number(value("itemPrice")).toLocaleString("ko-KR")}만원` : "";
    const groups = [
      ["보내는 분", [
        ["이름", value("senderName")],
        ["주소", address("sender")],
        ["휴대전화", joinPhone("senderMobile")],
        ["일반전화", joinPhone("senderTel")],
        ["이메일", value("senderEmail")],
      ]],
      ["받는 분", [
        ["이름", value("receiverName")],
        ["주소", address("receiver")],
        ["휴대전화", joinPhone("receiverMobile")],
        ["일반전화", joinPhone("receiverTel")],
      ]],
      ["물품 정보", [
        ["물품 종류", selectedText("itemType")],
        ["중량", weight],
        ["크기", selectedText("itemSize")],
        ["물품 가액", price],
      ]],
      ["방문 일시", [
        ["방문 희망일", value("visitDate")],
        ["물품 위치", checkedValue("pickupPlace")],
        ["결제 방법", checkedValue("payment")],
        ["요청사항", value("visitMemo")],
      ]],
    ];

    summary.replaceChildren();
    groups.forEach(([title, rows]) => {
      const heading = document.createElement("dt");
      heading.className = "summary__group";
      heading.textContent = title;
      summary.append(heading);
      rows
        .filter(([, text]) => text)
        .forEach(([term, text]) => {
          const dt = document.createElement("dt");
          const dd = document.createElement("dd");
          dt.textContent = term;
          dd.textContent = text;
          summary.append(dt, dd);
        });
    });
  }

  /* ---------- 단계 이동 ---------- */
  function goTo(index, { focus = true } = {}) {
    current = index;
    steps.forEach((step, i) => {
      step.hidden = i !== index;
      step.classList.toggle("is-active", i === index);
    });
    stepperItems.forEach((item, i) => {
      item.classList.toggle("is-current", i === index);
      item.classList.toggle("is-done", i < index);
      if (i === index) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });

    const last = index === steps.length - 1;
    prevButton.hidden = index === 0;
    nextButton.hidden = last;
    submitButton.hidden = !last;
    if (last) renderSummary();

    if (focus) {
      const title = steps[index].querySelector(".step__title");
      title.focus({ preventScroll: true });
      form.querySelector(".stepper").scrollIntoView({
        behavior: reduceMotion.matches ? "auto" : "smooth",
        block: "start",
      });
    }
  }

  nextButton.addEventListener("click", () => {
    if (validateStep(current)) goTo(current + 1);
  });

  prevButton.addEventListener("click", () => goTo(current - 1));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (current !== steps.length - 1) return;

    // 포트폴리오 데모: 실제 전송 없이 완료 화면만 표시
    form.querySelector("[data-summary]").hidden = true;
    actions.hidden = true;
    stepperItems.forEach((item) => {
      item.classList.remove("is-current");
      item.classList.add("is-done");
      item.removeAttribute("aria-current");
    });
    const complete = form.querySelector("[data-complete]");
    complete.hidden = false;
    complete.querySelector("a").focus();
  });

  // 입력 칸에서 Enter 를 누르면 '다음'으로 처리 (textarea 제외)
  form.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.target.tagName === "TEXTAREA") return;
    if (event.target.matches("button, a")) return;
    if (current < steps.length - 1) {
      event.preventDefault();
      nextButton.click();
    }
  });

  goTo(0, { focus: false });
}
