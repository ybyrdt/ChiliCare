(function () {
  "use strict";

  const HISTORY_KEY = "chilicare-diagnosis-history-v1";
  const symptomList = document.getElementById("symptomList");
  const form = document.getElementById("diagnosisForm");
  const alertBox = document.getElementById("diagnosisAlert");
  const resultSection = document.getElementById("resultSection");
  const resultContent = document.getElementById("resultContent");
  const historyList = document.getElementById("historyList");
  const clearHistoryButton = document.getElementById("clearHistoryButton");
  const symptomSearchInput = document.getElementById("symptomSearch");
  const clearSearchButton = document.getElementById("clearSearchButton");
  const symptomFilters = document.getElementById("symptomFilters");
  const symptomNoResults = document.getElementById("symptomNoResults");
  const mobileDiagnosisBar = document.getElementById("mobileDiagnosisBar");
  const mobileSelectedCount = document.getElementById("mobileSelectedCount");
  const mobileSubmitButton = document.getElementById("mobileSubmitButton");
  const backToTopButton = document.getElementById("backToTop");
  const diagnosisSection = document.getElementById("diagnosis");
  let activeFilter = "all";

  function formatDecimal(value, digits) {
    return Number(value).toFixed(digits).replace(".", ",");
  }

  function symptomCategories(symptom) {
    const text = symptom.text.toLowerCase();
    const cats = [];
    if (text.includes("daun")) cats.push("daun");
    if (text.includes("buah") || text.includes("bunga") || text.includes("berbuah")) cats.push("buah");
    if (text.includes("batang") || text.includes("akar") || text.includes("kulit")) cats.push("batang");
    if (text.includes("tanaman")) cats.push("tanaman");
    return cats;
  }

  function applySymptomFilters() {
    if (!symptomList || typeof symptomList.querySelectorAll !== "function") return;
    const query = symptomSearchInput && symptomSearchInput.value ? symptomSearchInput.value.trim().toLowerCase() : "";
    if (clearSearchButton && clearSearchButton.classList) {
      clearSearchButton.classList.toggle("d-none", query.length === 0);
    }
    let visibleCount = 0;
    const cols = symptomList.querySelectorAll("[data-symptom-id]");
    cols.forEach((col) => {
      const id = col.dataset.symptomId;
      const symptom = CHILICARE_DATA.symptoms.find((item) => item.id === id);
      if (!symptom) return;
      const input = form.elements[id];
      const isSelected = Boolean(input && Number(input.value) > 0);
      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "selected" ? isSelected : symptomCategories(symptom).includes(activeFilter));
      const matchesQuery =
        !query ||
        symptom.id.toLowerCase().includes(query) ||
        symptom.text.toLowerCase().includes(query);
      const show = matchesFilter && matchesQuery;
      col.classList.toggle("d-none", !show);
      if (show) visibleCount += 1;
    });
    if (symptomNoResults && symptomNoResults.classList) {
      symptomNoResults.classList.toggle("d-none", visibleCount > 0);
    }
  }

  function updateMobileBarVisibility() {
    if (!mobileDiagnosisBar || !diagnosisSection || typeof diagnosisSection.getBoundingClientRect !== "function") return;
    const count = CHILICARE_DATA.symptoms.filter((symptom) => {
      const input = form.elements[symptom.id];
      return input && Number(input.value) > 0;
    }).length;
    const rect = diagnosisSection.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > 180;
    const show = count > 0 && inView;
    mobileDiagnosisBar.classList.toggle("is-visible", show);
    if (typeof mobileDiagnosisBar.setAttribute === "function") {
      mobileDiagnosisBar.setAttribute("aria-hidden", String(!show));
    }
  }

  function renderSymptoms() {
    symptomList.innerHTML = CHILICARE_DATA.symptoms.map((symptom) => {
      const options = CHILICARE_DATA.confidenceOptions.map((option) =>
        `<option value="${option.value}">${option.label}</option>`
      ).join("");
      return `<div class="col-12 col-md-6" data-symptom-id="${symptom.id}"><div class="symptom-card">
        <div class="symptom-copy">
          <div class="symptom-meta"><span class="symptom-code">${symptom.id}</span><span class="symptom-expert">CF pakar ${formatDecimal(symptom.expert, 1)}</span></div>
          <span class="symptom-label">${symptom.text}</span>
        </div>
        <label class="visually-hidden" for="symptom-${symptom.id}">Tingkat keyakinan gejala ${symptom.id}</label>
        <select id="symptom-${symptom.id}" name="${symptom.id}" aria-label="Tingkat keyakinan: ${symptom.text}">${options}</select>
      </div></div>`;
    }).join("");
    updateSelectedSymptomCount();
  }

  function updateSelectedSymptomCount() {
    let count = 0;
    CHILICARE_DATA.symptoms.forEach((symptom) => {
      const input = form.elements[symptom.id];
      const active = Boolean(input && Number(input.value) > 0);
      if (active) count += 1;
      const card = input && typeof input.closest === "function" ? input.closest(".symptom-card") : null;
      if (card) card.classList.toggle("is-selected", active);
    });
    const countPill = document.getElementById("selectedSymptomCount");
    countPill.textContent = `${count} gejala dipilih`;
    countPill.classList.remove("is-bumped");
    if (count > 0 && countPill.offsetWidth !== undefined) {
      void countPill.offsetWidth;
      countPill.classList.add("is-bumped");
    }
    if (mobileSelectedCount) {
      mobileSelectedCount.textContent = `${count} gejala`;
    }
    if (activeFilter === "selected") {
      applySymptomFilters();
    }
    updateMobileBarVisibility();
  }

  function diseaseSymptoms(disease) {
    return disease.symptoms.map((id) => CHILICARE_DATA.symptoms.find((symptom) => symptom.id === id)).filter(Boolean);
  }

  function renderDiseases() {
    document.getElementById("diseaseCards").innerHTML = CHILICARE_DATA.diseases.map((disease) => {
      const symptoms = diseaseSymptoms(disease).map((symptom) => symptom.text).join("; ");
      const symptomCodes = disease.symptoms.map((id) => `<span class="disease-symptom-code">${id}</span>`).join("");
      return `<div class="col-md-6 col-xl-4"><article class="disease-card">
        <div class="disease-card-media"><img src="${disease.image}" alt="${disease.imageAlt}" loading="lazy"></div>
        <div class="disease-card-body"><div class="disease-top"><span class="disease-code">${disease.id}</span><span class="text-muted small">Basis pengetahuan</span></div>
          <h3>${disease.name}</h3>
          <p class="image-credit">Foto: <a href="${disease.creditUrl}" target="_blank" rel="noopener noreferrer">${disease.credit}</a></p>
          <div class="disease-symptom-codes" aria-label="Kode gejala terkait">${symptomCodes}</div>
          <details class="disease-details"><summary>Lihat detail penyakit</summary>
            <p class="disease-detail"><strong>Gejala terkait:</strong> ${symptoms}</p>
            <p class="disease-detail"><strong>Penyebab:</strong> ${disease.cause || "Data penyebab belum tersedia."}</p>
            <p class="disease-detail"><strong>Penanganan awal:</strong> ${disease.treatment || "Konsultasikan dengan penyuluh atau ahli pertanian sebelum mengambil tindakan."}</p>
          </details>
        </div></article></div>`;
    }).join("");
  }

  function readSelections() {
    const selected = {};
    CHILICARE_DATA.symptoms.forEach((symptom) => {
      selected[symptom.id] = Number(form.elements[symptom.id].value);
    });
    return selected;
  }

  function selectedSymptoms(selections) {
    return CHILICARE_DATA.symptoms
      .filter((symptom) => selections[symptom.id] > 0)
      .map((symptom) => ({ ...symptom, user: selections[symptom.id] }));
  }

  function showAlert(message, type) {
    alertBox.className = `alert diagnosis-alert alert-${type}`;
    alertBox.textContent = message;
    alertBox.classList.remove("d-none");
  }

  function hideAlert() {
    alertBox.classList.add("d-none");
    alertBox.textContent = "";
  }

  function renderCalculation(result) {
    const rows = result.evidence.map((item) => `<tr>
      <td><strong>${item.id}</strong> · ${item.text}</td>
      <td>${formatDecimal(item.expert, 2)}</td><td>${formatDecimal(item.user, 2)}</td>
      <td>${formatDecimal(item.expert, 2)} × ${formatDecimal(item.user, 2)} = <strong>${formatDecimal(item.evidence, 6)}</strong></td>
    </tr>`).join("");
    const steps = result.steps.length
      ? `<ol class="calculation-steps">${result.steps.map((step) => `<li>${formatDecimal(step.left, 6)} + ${formatDecimal(step.right, 6)} × (1 − ${formatDecimal(step.left, 6)}) = <strong>${formatDecimal(step.result, 6)}</strong></li>`).join("")}</ol>`
      : `<p class="calculation-steps">Satu gejala terkait: CF Gabungan sama dengan CF Evidence (${formatDecimal(result.confidence, 6)}).</p>`;
    return `<div class="result-block"><h3>Rincian CF Evidence · ${result.diseaseId}</h3><div class="calc-table-wrap"><table class="table calc-table"><thead><tr><th>Gejala</th><th>CF pakar</th><th>CF user</th><th>CF Evidence</th></tr></thead><tbody>${rows}</tbody></table></div><h4 class="mt-3 mb-2 fs-6 fw-bold">Tahapan CF Gabungan</h4>${steps}</div>`;
  }

  function getTiedTopResults(results) {
    if (!Array.isArray(results) || results.length === 0) return [];
    const topValue = typeof results[0].confidence === "number" ? results[0].confidence : results[0].percentage;
    return results.filter((item) => {
      const value = typeof item.confidence === "number" ? item.confidence : item.percentage;
      return Math.abs(value - topValue) < 1e-9;
    });
  }

  function formatDiseaseList(names) {
    if (names.length <= 1) return names[0] || "";
    if (names.length === 2) return `${names[0]} dan ${names[1]}`;
    return `${names.slice(0, -1).join(", ")}, dan ${names[names.length - 1]}`;
  }

  function getDistinguishingSuggestions(tiedDiseases, chosenIds) {
    const symptomById = new Map(CHILICARE_DATA.symptoms.map((symptom) => [symptom.id, symptom]));
    const countsAcrossTied = new Map();
    tiedDiseases.forEach((disease) => {
      disease.symptoms.forEach((id) => {
        countsAcrossTied.set(id, (countsAcrossTied.get(id) || 0) + 1);
      });
    });

    return tiedDiseases
      .map((disease) => {
        const candidates = disease.symptoms
          .filter((id) => !chosenIds.has(id) && countsAcrossTied.get(id) < tiedDiseases.length)
          .map((id) => symptomById.get(id))
          .filter(Boolean)
          .sort((a, b) => {
            const shareDiff = countsAcrossTied.get(a.id) - countsAcrossTied.get(b.id);
            if (shareDiff !== 0) return shareDiff;
            return b.expert - a.expert;
          })
          .slice(0, 2);
        return { disease, candidates };
      })
      .filter((item) => item.candidates.length > 0);
  }

  function renderResult(results, selections, storedDate) {
    const chosen = selectedSymptoms(selections);
    const chosenIds = new Set(chosen.map((symptom) => symptom.id));
    const top = results[0];
    const winner = CHILICARE_DATA.diseases.find((disease) => disease.id === top.diseaseId);
    const tiedTop = getTiedTopResults(results);
    const isTie = tiedTop.length > 1;
    const tiedIds = new Set(tiedTop.map((item) => item.diseaseId));
    const tiedDiseases = tiedTop
      .map((item) => CHILICARE_DATA.diseases.find((disease) => disease.id === item.diseaseId))
      .filter(Boolean);
    const tiedNames = tiedDiseases.map((disease) => disease.name);
    const tiedCodesHtml = tiedDiseases.map((disease) => `<span class="disease-code">${disease.id}</span>`).join("");
    const tieMessage = `Ada ${tiedDiseases.length} kemungkinan penyakit yang memiliki tingkat keyakinan yang sama, yaitu ${formatDiseaseList(tiedNames)}. Silakan masukkan 1 gejala lain agar hasil diagnosa lebih baik.`;
    const distinguishing = isTie ? getDistinguishingSuggestions(tiedDiseases, chosenIds) : [];
    const tieSuggestionsHtml = distinguishing.length
      ? `<div class="tie-suggestions">
          <div class="tie-suggestions-title"><i class="bi bi-lightbulb-fill"></i> Saran gejala pembeda yang bisa dicek:</div>
          <div class="tie-suggestion-grid">${distinguishing.map(({ disease, candidates }) =>
            `<div class="tie-suggestion-item"><strong>${disease.shortName} (${disease.id})</strong><div class="tie-symptom-links">${candidates.map((s) =>
              `<button type="button" class="tie-symptom-btn" data-jump-symptom="${s.id}"><b>${s.id}</b><span>${s.text}</span></button>`
            ).join("")}</div></div>`
          ).join("")}</div>
        </div>`
      : "";
    const tags = chosen.map((symptom) => `<span class="selected-tag"><b>${symptom.id}</b>${symptom.text} · user ${formatDecimal(symptom.user, 1)}</span>`).join("");
    let altNumber = 0;
    const alternatives = results.map((item, index) => {
      const disease = CHILICARE_DATA.diseases.find((entry) => entry.id === item.diseaseId);
      const isTopItem = tiedIds.has(item.diseaseId);
      const label = isTopItem
        ? (isTie ? "Kemungkinan sama tinggi · " : "Kemungkinan tertinggi · ")
        : `Alternatif ${++altNumber} · `;
      const isOpen = isTie ? isTopItem : index === 0;
      return `<details class="alt-result" ${isOpen ? "open" : ""}><summary class="alt-result-head"><strong>${label}${disease.name}</strong><span>${formatDecimal(item.percentage, 2)}%</span></summary>${renderCalculation(item)}</details>`;
    }).join("");
    const topResultBody = isTie
      ? `<div><div class="d-flex flex-wrap gap-2">${tiedCodesHtml}</div><h3>${tiedDiseases.length} Kemungkinan Penyakit Sama Kuat</h3><p>${tieMessage}</p></div>`
      : `<div><span class="disease-code">${winner.id}</span><h3>${winner.name}</h3><p>Hasil tertinggi berdasarkan gejala yang Anda pilih. Nilai ini bukan kepastian diagnosis.</p></div>`;
    const infoDiseases = isTie ? tiedDiseases : [winner];
    const diseaseInfoHtml = infoDiseases.map((disease) =>
      `<article class="disease-info-card">
        <div class="disease-info-card-head"><span class="disease-code">${disease.id}</span><strong>${disease.name}</strong></div>
        <p><strong>Penyebab:</strong> ${disease.cause || "Data penyebab belum tersedia."}</p>
        <p><strong>Penanganan awal:</strong> ${disease.treatment || "Konsultasikan dengan penyuluh atau ahli pertanian sebelum mengambil tindakan."}</p>
      </article>`
    ).join("");

    resultContent.innerHTML = `<div class="top-result${isTie ? " is-tie" : ""}">
      ${topResultBody}
      <div class="result-score"><strong>${formatDecimal(top.percentage, 2)}%</strong><span>tingkat keyakinan CF</span></div>
    </div>
    ${tieSuggestionsHtml}
    <div class="result-block"><h3>Gejala yang dipilih (${chosen.length})</h3><div class="selected-tags">${tags}</div></div>
    <div class="result-block"><h3>Informasi penyakit &amp; penanganan awal</h3><div class="disease-info-grid">${diseaseInfoHtml}</div></div>
    <div class="result-block"><h3>Urutan kemungkinan penyakit &amp; transparansi perhitungan</h3>${alternatives}</div>
    <p class="result-warning mt-3 mb-0">Basis pengetahuan merujuk pada jurnal Agus, Wulandari &amp; Astuti (2017). Penanganan di atas bersifat langkah awal umum; konsultasikan dengan penyuluh atau ahli pertanian sebelum penggunaan pestisida atau tindakan lanjutan.</p>`;
    resultSection.classList.remove("d-none", "is-entering");
    void resultSection.offsetWidth;
    resultSection.classList.add("is-entering");
    document.getElementById("resultTitle").textContent = "Hasil diagnosis";
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
    saveHistory({
      date: storedDate || new Date().toISOString(),
      symptoms: chosen,
      selections,
      diseaseId: top.diseaseId,
      percentage: top.percentage,
      results
    });
  }

  function readHistory() {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error("Riwayat diagnosis tidak dapat dibaca dari LocalStorage.", error);
      return [];
    }
  }

  function saveHistory(entry) {
    try {
      const history = readHistory();
      history.unshift(entry);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
      renderHistory();
    } catch (error) {
      console.error("Riwayat diagnosis tidak dapat disimpan ke LocalStorage.", error);
      showAlert("Hasil diagnosis ditampilkan, tetapi riwayat tidak dapat disimpan di browser ini.", "warning");
    }
  }

  function renderHistory() {
    const history = readHistory();
    clearHistoryButton.classList.toggle("d-none", history.length === 0);
    if (history.length === 0) {
      historyList.innerHTML = `<div class="history-empty"><i class="bi bi-journal-medical"></i>Belum ada riwayat diagnosis di perangkat ini.</div>`;
      return;
    }
    historyList.innerHTML = history.map((entry, index) => {
      const disease = CHILICARE_DATA.diseases.find((item) => item.id === entry.diseaseId);
      const date = new Date(entry.date);
      const dateText = Number.isNaN(date.getTime()) ? "Tanggal tidak tersedia" : date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
      const symptomText = Array.isArray(entry.symptoms) ? entry.symptoms.map((item) => item.id).join(", ") : "";
      const detailRows = Array.isArray(entry.results)
        ? entry.results.map((result) => `<tr><td>${result.diseaseId} · ${result.diseaseName || ""}</td><td>${formatDecimal(result.percentage, 2)}%</td></tr>`).join("")
        : "";
      const tiedTop = getTiedTopResults(entry.results);
      const tiedNames = tiedTop.length > 1
        ? tiedTop
            .map((item) => {
              const found = CHILICARE_DATA.diseases.find((d) => d.id === item.diseaseId);
              return found ? found.name : item.diseaseName;
            })
            .filter(Boolean)
        : [];
      const historyTitle = tiedNames.length > 1
        ? formatDiseaseList(tiedNames)
        : (disease ? disease.name : "Diagnosis tidak ditemukan");
      return `<article class="history-item">
        <div><h3>${historyTitle}</h3><p>${dateText} · Gejala: ${symptomText || "Tidak tersedia"}</p>
          <details class="history-detail"><summary>Detail diagnosis</summary>
            ${detailRows ? `<div class="calc-table-wrap"><table class="table calc-table history-detail-table"><thead><tr><th>Penyakit</th><th>CF</th></tr></thead><tbody>${detailRows}</tbody></table></div>` : "<p>Rincian perhitungan lama tidak tersedia.</p>"}
          </details>
          <div class="history-actions">
            <button class="btn history-repeat" data-history-index="${index}" type="button">Diagnosis ulang <i class="bi bi-arrow-right ms-2"></i></button>
            <button class="btn history-delete" data-history-index="${index}" type="button"><i class="bi bi-trash3 me-1"></i>Hapus</button>
          </div>
        </div>
        <div class="history-score">${formatDecimal(entry.percentage, 2)}%<small>CF</small></div>
      </article>`;
    }).join("");
  }

  function repeatHistory(index) {
    const entry = readHistory()[index];
    if (!entry) return;
    form.reset();
    CHILICARE_DATA.symptoms.forEach((symptom) => {
      const input = form.elements[symptom.id];
      if (!input) return;
      if (entry.selections && Object.prototype.hasOwnProperty.call(entry.selections, symptom.id)) {
        input.value = String(entry.selections[symptom.id]);
      } else {
        const savedSymptom = Array.isArray(entry.symptoms)
          ? entry.symptoms.find((item) => item.id === symptom.id)
          : null;
        input.value = savedSymptom ? String(savedSymptom.user) : "0";
      }
    });
    updateSelectedSymptomCount();
    resultSection.classList.add("d-none");
    hideAlert();
    document.getElementById("diagnosis").scrollIntoView({ behavior: "smooth" });
  }

  function deleteHistory(index) {
    if (!window.confirm("Hapus satu riwayat diagnosis ini?")) return;
    const history = readHistory();
    history.splice(index, 1);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      renderHistory();
    } catch (error) {
      console.error("Satu riwayat diagnosis tidak dapat dihapus dari LocalStorage.", error);
      showAlert("Riwayat tidak dapat dihapus dari browser ini.", "danger");
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    hideAlert();
    const selections = readSelections();
    const chosen = selectedSymptoms(selections);
    if (chosen.length === 0) {
      resultSection.classList.add("d-none");
      showAlert("Pilih setidaknya satu gejala dengan tingkat keyakinan lebih dari 0,0 untuk memproses diagnosis.", "warning");
      return;
    }

    const results = calculateAllDiseases(CHILICARE_DATA.diseases, selections, CHILICARE_DATA.symptoms);
    if (results.length === 0) {
      resultSection.classList.add("d-none");
      showAlert("Diagnosis tidak ditemukan. Tidak ada aturan penyakit yang cocok dengan gejala yang dipilih.", "info");
      return;
    }
    renderResult(results, selections);
  });

  document.getElementById("resetButton").addEventListener("click", () => {
    form.reset();
    updateSelectedSymptomCount();
    resultSection.classList.add("d-none");
    hideAlert();
  });

  document.getElementById("repeatButton").addEventListener("click", () => {
    resultSection.classList.add("d-none");
    hideAlert();
    document.getElementById("diagnosis").scrollIntoView({ behavior: "smooth" });
  });

  clearHistoryButton.addEventListener("click", () => {
    if (!window.confirm("Hapus semua riwayat diagnosis yang tersimpan di browser ini?")) return;
    try {
      localStorage.removeItem(HISTORY_KEY);
      renderHistory();
    } catch (error) {
      console.error("Riwayat diagnosis tidak dapat dihapus dari LocalStorage.", error);
      showAlert("Riwayat tidak dapat dihapus dari browser ini.", "danger");
    }
  });

  historyList.addEventListener("click", (event) => {
    const repeatButton = event.target.closest(".history-repeat");
    if (repeatButton) repeatHistory(Number(repeatButton.dataset.historyIndex));
    const deleteButton = event.target.closest(".history-delete");
    if (deleteButton) deleteHistory(Number(deleteButton.dataset.historyIndex));
  });

  symptomList.addEventListener("change", updateSelectedSymptomCount);

  const navToggle = document.querySelector(".navbar-toggler");
  const navMenu = document.getElementById("mainNav");
  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    navMenu.classList.toggle("show", !expanded);
  });
  navMenu.addEventListener("click", (event) => {
    if (event.target.closest(".nav-link, .btn")) {
      navMenu.classList.remove("show");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });

  const siteNav = document.querySelector(".site-nav");
  if (siteNav && typeof window.addEventListener === "function") {
    const navLinks = typeof document.querySelectorAll === "function"
      ? Array.from(document.querySelectorAll(".site-nav .nav-link[href^='#']"))
      : [];
    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute("href").slice(1);
        return { link, el: document.getElementById(id) };
      })
      .filter((item) => item.el);

    const onScroll = () => {
      const scrollY = window.scrollY || 0;
      siteNav.classList.toggle("is-scrolled", scrollY > 24);
      if (backToTopButton) {
        backToTopButton.classList.toggle("is-visible", scrollY > 520);
      }
      updateMobileBarVisibility();
      if (sections.length) {
        const probe = scrollY + 140;
        let current = sections[0];
        sections.forEach((item) => {
          if (item.el.offsetTop <= probe) current = item;
        });
        sections.forEach((item) => {
          item.link.classList.toggle("is-active", item === current);
        });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function resetFilters() {
    activeFilter = "all";
    if (symptomSearchInput) symptomSearchInput.value = "";
    if (symptomFilters && typeof symptomFilters.querySelectorAll === "function") {
      symptomFilters.querySelectorAll(".filter-chip").forEach((chip) => {
        chip.classList.toggle("is-active", chip.dataset.filter === "all");
      });
    }
    applySymptomFilters();
  }

  if (symptomSearchInput && typeof symptomSearchInput.addEventListener === "function") {
    symptomSearchInput.addEventListener("input", applySymptomFilters);
  }
  if (clearSearchButton && typeof clearSearchButton.addEventListener === "function") {
    clearSearchButton.addEventListener("click", () => {
      if (symptomSearchInput) {
        symptomSearchInput.value = "";
        symptomSearchInput.focus();
      }
      applySymptomFilters();
    });
  }
  if (symptomFilters && typeof symptomFilters.addEventListener === "function") {
    symptomFilters.addEventListener("click", (event) => {
      const chip = event.target.closest(".filter-chip");
      if (!chip) return;
      activeFilter = chip.dataset.filter || "all";
      symptomFilters.querySelectorAll(".filter-chip").forEach((btn) => {
        btn.classList.toggle("is-active", btn === chip);
      });
      applySymptomFilters();
    });
  }
  const resetFilterButton = document.getElementById("resetFilterButton");
  if (resetFilterButton && typeof resetFilterButton.addEventListener === "function") {
    resetFilterButton.addEventListener("click", resetFilters);
  }
  const printButton = document.getElementById("printButton");
  if (printButton && typeof printButton.addEventListener === "function") {
    printButton.addEventListener("click", () => {
      if (typeof window.print === "function") window.print();
    });
  }
  if (mobileSubmitButton && typeof mobileSubmitButton.addEventListener === "function") {
    mobileSubmitButton.addEventListener("click", () => {
      if (typeof form.requestSubmit === "function") form.requestSubmit();
      else form.dispatchEvent(new Event("submit", { cancelable: true }));
    });
  }
  if (backToTopButton && typeof backToTopButton.addEventListener === "function") {
    backToTopButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  if (resultContent && typeof resultContent.addEventListener === "function") {
    resultContent.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-jump-symptom]");
      if (!btn) return;
      const targetId = btn.dataset.jumpSymptom;
      resetFilters();
      const input = form.elements[targetId];
      if (!input) return;
      const card = typeof input.closest === "function" ? input.closest(".symptom-card") : null;
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.remove("is-highlighted");
        void card.offsetWidth;
        card.classList.add("is-highlighted");
      }
      if (typeof input.focus === "function") {
        setTimeout(() => input.focus({ preventScroll: true }), 420);
      }
    });
  }

  function initScrollReveal() {
    if (typeof document.querySelectorAll !== "function") return;
    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll(
      ".benefit-item, .step-card, .about-visual, .about-section .col-lg-7, .system-fact, .disease-card, .diagnosis-intro, .symptom-toolbar, .history-empty, .history-item, .team-card"
    );
    if (!targets.length) return;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    document.body.classList.add("has-motion");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );
    targets.forEach((el, index) => {
      if (!el.classList.contains("reveal")) {
        el.classList.add("reveal");
        const stagger = (index % 3) * 70;
        el.style.setProperty("--reveal-delay", `${stagger}ms`);
      }
      observer.observe(el);
    });
  }

  renderSymptoms();
  renderDiseases();
  renderHistory();
  initScrollReveal();
  document.getElementById("currentYear").textContent = String(new Date().getFullYear());
}());
