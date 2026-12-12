(function () {
  "use strict";

  var STORAGE_KEY = "caloriepulse_state_v1";
  var RING_RADIUS = 74;
  var RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  var MEALS = [
    { id: "breakfast", label: "Breakfast" },
    { id: "lunch", label: "Lunch" },
    { id: "dinner", label: "Dinner" },
    { id: "snacks", label: "Snacks" }
  ];

  var DEFAULT_GOALS = {
    calories: 2000,
    protein: 150,
    carbs: 220,
    fat: 65,
    water: 2500
  };

  var PRESET_FOODS = [
    { id: "preset-oats", name: "Rolled Oats (1/2 cup dry)", kcal: 150, protein: 5, carbs: 27, fat: 3 },
    { id: "preset-egg", name: "Whole Egg (1 large)", kcal: 72, protein: 6.3, carbs: 0.4, fat: 4.8 },
    { id: "preset-eggwhite", name: "Egg Whites (100g)", kcal: 52, protein: 11, carbs: 0.7, fat: 0.2 },
    { id: "preset-banana", name: "Banana (1 medium)", kcal: 105, protein: 1.3, carbs: 27, fat: 0.4 },
    { id: "preset-apple", name: "Apple (1 medium)", kcal: 95, protein: 0.5, carbs: 25, fat: 0.3 },
    { id: "preset-greek-yogurt", name: "Greek Yogurt Nonfat (170g)", kcal: 100, protein: 17, carbs: 6, fat: 0.7 },
    { id: "preset-chicken", name: "Chicken Breast Grilled (150g)", kcal: 248, protein: 46.5, carbs: 0, fat: 5.4 },
    { id: "preset-salmon", name: "Atlantic Salmon Cooked (150g)", kcal: 312, protein: 34, carbs: 0, fat: 18.5 },
    { id: "preset-rice", name: "Cooked White Rice (1 cup)", kcal: 205, protein: 4.3, carbs: 44.5, fat: 0.4 },
    { id: "preset-brown-rice", name: "Cooked Brown Rice (1 cup)", kcal: 216, protein: 5, carbs: 45, fat: 1.8 },
    { id: "preset-quinoa", name: "Cooked Quinoa (1 cup)", kcal: 222, protein: 8.1, carbs: 39.4, fat: 3.6 },
    { id: "preset-broccoli", name: "Steamed Broccoli (1 cup)", kcal: 55, protein: 3.7, carbs: 11.2, fat: 0.6 },
    { id: "preset-avocado", name: "Avocado (1/2 medium)", kcal: 120, protein: 1.5, carbs: 6.4, fat: 11 },
    { id: "preset-almonds", name: "Almonds (28g / ~23 nuts)", kcal: 164, protein: 6, carbs: 6.1, fat: 14.2 },
    { id: "preset-pb", name: "Peanut Butter (1 tbsp)", kcal: 94, protein: 4, carbs: 3.1, fat: 8 },
    { id: "preset-whey", name: "Whey Protein Shake (1 scoop)", kcal: 120, protein: 24, carbs: 3, fat: 1.5 },
    { id: "preset-toast", name: "Whole Wheat Toast (1 slice)", kcal: 80, protein: 4, carbs: 14, fat: 1 },
    { id: "preset-olive-oil", name: "Olive Oil (1 tbsp)", kcal: 119, protein: 0, carbs: 0, fat: 13.5 },
    { id: "preset-latte", name: "Cafe Latte Whole Milk (12 oz)", kcal: 160, protein: 8, carbs: 13, fat: 8 },
    { id: "preset-coffee", name: "Black Coffee (1 cup)", kcal: 2, protein: 0.3, carbs: 0, fat: 0 },
    { id: "preset-tuna", name: "Canned Tuna in Water (1 can)", kcal: 120, protein: 26, carbs: 0, fat: 1 },
    { id: "preset-sweet-potato", name: "Baked Sweet Potato (150g)", kcal: 135, protein: 3, carbs: 31, fat: 0.2 },
    { id: "preset-cottage", name: "Cottage Cheese Lowfat (1/2 cup)", kcal: 92, protein: 14, carbs: 4.5, fat: 1.5 },
    { id: "preset-dark-choc", name: "Dark Chocolate 70% (20g)", kcal: 115, protein: 1.5, carbs: 9, fat: 8.5 }
  ];

  var state = loadState();
  var selectedDate = getTodayStr();
  var toastTimer = null;

  // DOM Elements
  var datePicker = document.getElementById("date-picker");
  var dateLabel = document.getElementById("date-label");
  var prevDayBtn = document.getElementById("prev-day-btn");
  var nextDayBtn = document.getElementById("next-day-btn");
  var todayBtn = document.getElementById("today-btn");
  var openAddBtn = document.getElementById("open-add-btn");
  var goalsBtn = document.getElementById("goals-btn");
  var dataBtn = document.getElementById("data-btn");
  var togglePresetsBtn = document.getElementById("toggle-presets-btn");

  var summaryDateText = document.getElementById("summary-date-text");
  var calorieStatusPill = document.getElementById("calorie-status-pill");
  var calorieRingProgress = document.getElementById("calorie-ring-progress");
  var caloriesRemainingEl = document.getElementById("calories-remaining");
  var caloriesRemainingLabel = document.getElementById("calories-remaining-label");
  var statGoal = document.getElementById("stat-goal");
  var statConsumed = document.getElementById("stat-consumed");
  var statBurned = document.getElementById("stat-burned");
  var statNet = document.getElementById("stat-net");

  var macroProteinText = document.getElementById("macro-protein-text");
  var macroProteinBar = document.getElementById("macro-protein-bar");
  var macroCarbsText = document.getElementById("macro-carbs-text");
  var macroCarbsBar = document.getElementById("macro-carbs-bar");
  var macroFatText = document.getElementById("macro-fat-text");
  var macroFatBar = document.getElementById("macro-fat-bar");

  var waterSubtitle = document.getElementById("water-subtitle");
  var waterPercent = document.getElementById("water-percent");
  var waterBar = document.getElementById("water-bar");
  var waterMinusBtn = document.getElementById("water-minus-btn");
  var waterPlus250Btn = document.getElementById("water-plus-250-btn");
  var waterPlus500Btn = document.getElementById("water-plus-500-btn");

  var exerciseForm = document.getElementById("exercise-form");
  var exerciseNameInput = document.getElementById("exercise-name");
  var exerciseKcalInput = document.getElementById("exercise-kcal");
  var exerciseList = document.getElementById("exercise-list");
  var clearExerciseBtn = document.getElementById("clear-exercise-btn");

  var weeklyChart = document.getElementById("weekly-chart");
  var sevenDayAvg = document.getElementById("seven-day-avg");

  var foodSearchInput = document.getElementById("food-search-input");
  var searchResults = document.getElementById("search-results");
  var foodForm = document.getElementById("food-form");
  var editEntryIdInput = document.getElementById("edit-entry-id");
  var foodNameInput = document.getElementById("food-name");
  var foodMealSelect = document.getElementById("food-meal");
  var foodKcalInput = document.getElementById("food-kcal");
  var foodProteinInput = document.getElementById("food-protein");
  var foodCarbsInput = document.getElementById("food-carbs");
  var foodFatInput = document.getElementById("food-fat");
  var foodServingsInput = document.getElementById("food-servings");
  var saveToLibraryCheckbox = document.getElementById("save-to-library");
  var cancelEditBtn = document.getElementById("cancel-edit-btn");
  var submitFoodBtn = document.getElementById("submit-food-btn");
  var mealsContainer = document.getElementById("meals-container");

  var goalsModal = document.getElementById("goals-modal");
  var goalsForm = document.getElementById("goals-form");
  var goalCaloriesInput = document.getElementById("goal-calories");
  var goalProteinInput = document.getElementById("goal-protein");
  var goalCarbsInput = document.getElementById("goal-carbs");
  var goalFatInput = document.getElementById("goal-fat");
  var goalWaterInput = document.getElementById("goal-water");

  var libraryModal = document.getElementById("library-modal");
  var libraryFilterInput = document.getElementById("library-filter-input");
  var libraryMealSelect = document.getElementById("library-meal-select");
  var libraryList = document.getElementById("library-list");

  var dataModal = document.getElementById("data-modal");
  var exportJsonBtn = document.getElementById("export-json-btn");
  var importJsonInput = document.getElementById("import-json-input");
  var loadSampleBtn = document.getElementById("load-sample-btn");
  var clearAllBtn = document.getElementById("clear-all-btn");

  var toastEl = document.getElementById("toast");

  init();

  function init() {
    calorieRingProgress.style.strokeDasharray = RING_CIRCUMFERENCE.toFixed(2);
    datePicker.value = selectedDate;
    bindEvents();
    renderAll();
  }

  function bindEvents() {
    datePicker.addEventListener("change", function () {
      if (datePicker.value) {
        selectedDate = datePicker.value;
        resetFoodForm();
        renderAll();
      }
    });

    prevDayBtn.addEventListener("click", function () {
      selectedDate = shiftDateStr(selectedDate, -1);
      datePicker.value = selectedDate;
      resetFoodForm();
      renderAll();
    });

    nextDayBtn.addEventListener("click", function () {
      selectedDate = shiftDateStr(selectedDate, 1);
      datePicker.value = selectedDate;
      resetFoodForm();
      renderAll();
    });

    todayBtn.addEventListener("click", function () {
      selectedDate = getTodayStr();
      datePicker.value = selectedDate;
      resetFoodForm();
      renderAll();
    });

    openAddBtn.addEventListener("click", function () {
      foodSearchInput.focus();
      foodSearchInput.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    // Food Search Autocomplete
    foodSearchInput.addEventListener("input", renderSearchResults);
    foodSearchInput.addEventListener("focus", renderSearchResults);

    document.addEventListener("click", function (event) {
      if (!event.target.closest(".search-box-wrap")) {
        searchResults.classList.add("hidden");
      }
    });

    // Food Form Submit
    foodForm.addEventListener("submit", handleFoodSubmit);
    cancelEditBtn.addEventListener("click", resetFoodForm);

    // Water Controls
    waterMinusBtn.addEventListener("click", function () {
      adjustWater(-250);
    });
    waterPlus250Btn.addEventListener("click", function () {
      adjustWater(250);
    });
    waterPlus500Btn.addEventListener("click", function () {
      adjustWater(500);
    });

    // Exercise Controls
    exerciseForm.addEventListener("submit", handleExerciseSubmit);
    clearExerciseBtn.addEventListener("click", function () {
      var day = getDayData(selectedDate);
      if (day.exercises.length === 0) return;
      day.exercises = [];
      saveState();
      renderAll();
      showToast("Activity cleared for " + formatReadableDate(selectedDate));
    });

    // Goals Modal
    goalsBtn.addEventListener("click", openGoalsModal);
    goalsForm.addEventListener("submit", handleGoalsSubmit);
    document.querySelectorAll(".goal-preset-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        goalCaloriesInput.value = btn.getAttribute("data-kcal");
        goalProteinInput.value = btn.getAttribute("data-p");
        goalCarbsInput.value = btn.getAttribute("data-c");
        goalFatInput.value = btn.getAttribute("data-f");
      });
    });

    // Food Library Modal
    togglePresetsBtn.addEventListener("click", function () {
      libraryMealSelect.value = foodMealSelect.value;
      libraryFilterInput.value = "";
      renderLibraryList();
      openModal("library-modal");
      libraryFilterInput.focus();
    });
    libraryFilterInput.addEventListener("input", renderLibraryList);

    // Data Modal
    dataBtn.addEventListener("click", function () {
      openModal("data-modal");
    });
    exportJsonBtn.addEventListener("click", exportDataAsJson);
    importJsonInput.addEventListener("change", importDataFromJson);
    loadSampleBtn.addEventListener("click", loadSampleWeek);
    clearAllBtn.addEventListener("click", clearAllData);

    // Modal close buttons & backdrop click
    document.querySelectorAll("[data-close]").forEach(function (el) {
      el.addEventListener("click", function () {
        closeModal(el.getAttribute("data-close"));
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
      backdrop.addEventListener("click", function (event) {
        if (event.target === backdrop) {
          backdrop.classList.add("hidden");
        }
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        document.querySelectorAll(".modal-backdrop").forEach(function (m) {
          m.classList.add("hidden");
        });
        searchResults.classList.add("hidden");
      }
    });
  }

  // State Management
  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return createInitialState();
      }
      var parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch (err) {
      return createInitialState();
    }
  }

  function createInitialState() {
    return {
      goals: Object.assign({}, DEFAULT_GOALS),
      days: {},
      customFoods: []
    };
  }

  function normalizeState(raw) {
    var base = createInitialState();
    if (!raw || typeof raw !== "object") return base;

    if (raw.goals && typeof raw.goals === "object") {
      base.goals = {
        calories: clampNum(raw.goals.calories, 500, 10000, DEFAULT_GOALS.calories),
        protein: clampNum(raw.goals.protein, 0, 1000, DEFAULT_GOALS.protein),
        carbs: clampNum(raw.goals.carbs, 0, 1000, DEFAULT_GOALS.carbs),
        fat: clampNum(raw.goals.fat, 0, 1000, DEFAULT_GOALS.fat),
        water: clampNum(raw.goals.water, 250, 10000, DEFAULT_GOALS.water)
      };
    }

    if (raw.days && typeof raw.days === "object") {
      Object.keys(raw.days).forEach(function (dateKey) {
        var d = raw.days[dateKey];
        if (!d || typeof d !== "object") return;
        base.days[dateKey] = {
          foods: Array.isArray(d.foods) ? d.foods : [],
          exercises: Array.isArray(d.exercises) ? d.exercises : [],
          water: typeof d.water === "number" && d.water >= 0 ? d.water : 0
        };
      });
    }

    if (Array.isArray(raw.customFoods)) {
      base.customFoods = raw.customFoods;
    }

    return base;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showToast("Storage limit reached — could not save changes");
    }
  }

  function getDayData(dateStr) {
    if (!state.days[dateStr]) {
      state.days[dateStr] = { foods: [], exercises: [], water: 0 };
    }
    return state.days[dateStr];
  }

  function getAllLibraryFoods() {
    var custom = state.customFoods.map(function (item) {
      return Object.assign({}, item, { isCustom: true });
    });
    var presets = PRESET_FOODS.map(function (item) {
      return Object.assign({}, item, { isCustom: false });
    });
    return custom.concat(presets);
  }

  // Event Handlers
  function handleFoodSubmit(event) {
    event.preventDefault();

    var name = foodNameInput.value.trim();
    var meal = foodMealSelect.value;
    var baseKcal = parseFloat(foodKcalInput.value);
    var baseProtein = parseFloat(foodProteinInput.value) || 0;
    var baseCarbs = parseFloat(foodCarbsInput.value) || 0;
    var baseFat = parseFloat(foodFatInput.value) || 0;
    var servings = parseFloat(foodServingsInput.value) || 1;

    if (!name || isNaN(baseKcal) || baseKcal < 0 || servings <= 0) {
      showToast("Please enter a valid food name, calories, and servings");
      return;
    }

    var day = getDayData(selectedDate);
    var editId = editEntryIdInput.value;

    if (editId) {
      var target = day.foods.find(function (f) { return f.id === editId; });
      if (target) {
        target.name = name;
        target.meal = meal;
        target.baseKcal = roundOne(baseKcal);
        target.baseProtein = roundOne(baseProtein);
        target.baseCarbs = roundOne(baseCarbs);
        target.baseFat = roundOne(baseFat);
        target.servings = roundOne(servings);
        showToast("Updated " + name);
      }
    } else {
      day.foods.push({
        id: makeId("food"),
        name: name,
        meal: meal,
        baseKcal: roundOne(baseKcal),
        baseProtein: roundOne(baseProtein),
        baseCarbs: roundOne(baseCarbs),
        baseFat: roundOne(baseFat),
        servings: roundOne(servings),
        createdAt: Date.now()
      });
      showToast("Added " + name + " to " + meal);
    }

    if (saveToLibraryCheckbox.checked) {
      var exists = state.customFoods.some(function (c) {
        return c.name.toLowerCase() === name.toLowerCase();
      });
      if (!exists) {
        state.customFoods.unshift({
          id: makeId("custom"),
          name: name,
          kcal: roundOne(baseKcal),
          protein: roundOne(baseProtein),
          carbs: roundOne(baseCarbs),
          fat: roundOne(baseFat)
        });
      }
    }

    saveState();
    resetFoodForm();
    renderAll();
  }

  function resetFoodForm() {
    editEntryIdInput.value = "";
    foodNameInput.value = "";
    foodKcalInput.value = "";
    foodProteinInput.value = "";
    foodCarbsInput.value = "";
    foodFatInput.value = "";
    foodServingsInput.value = "1";
    saveToLibraryCheckbox.checked = false;
    submitFoodBtn.textContent = "Add to Log";
    cancelEditBtn.classList.add("hidden");
  }

  function startEditFood(entryId) {
    var day = getDayData(selectedDate);
    var entry = day.foods.find(function (f) { return f.id === entryId; });
    if (!entry) return;

    editEntryIdInput.value = entry.id;
    foodNameInput.value = entry.name;
    foodMealSelect.value = entry.meal;
    foodKcalInput.value = entry.baseKcal;
    foodProteinInput.value = entry.baseProtein;
    foodCarbsInput.value = entry.baseCarbs;
    foodFatInput.value = entry.baseFat;
    foodServingsInput.value = entry.servings;
    saveToLibraryCheckbox.checked = false;

    submitFoodBtn.textContent = "Update Entry";
    cancelEditBtn.classList.remove("hidden");
    foodNameInput.focus();
    foodForm.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function deleteFood(entryId) {
    var day = getDayData(selectedDate);
    day.foods = day.foods.filter(function (f) { return f.id !== entryId; });
    if (editEntryIdInput.value === entryId) {
      resetFoodForm();
    }
    saveState();
    renderAll();
    showToast("Entry removed");
  }

  function duplicateFood(entryId) {
    var day = getDayData(selectedDate);
    var entry = day.foods.find(function (f) { return f.id === entryId; });
    if (!entry) return;

    day.foods.push(Object.assign({}, entry, {
      id: makeId("food"),
      createdAt: Date.now()
    }));
    saveState();
    renderAll();
    showToast("Duplicated " + entry.name);
  }

  function adjustWater(deltaMl) {
    var day = getDayData(selectedDate);
    day.water = Math.max(0, (day.water || 0) + deltaMl);
    saveState();
    renderWater();
  }

  function handleExerciseSubmit(event) {
    event.preventDefault();
    var name = exerciseNameInput.value.trim();
    var kcal = parseInt(exerciseKcalInput.value, 10);
    if (!name || isNaN(kcal) || kcal <= 0) return;

    var day = getDayData(selectedDate);
    day.exercises.push({
      id: makeId("ex"),
      name: name,
      kcal: kcal
    });

    exerciseNameInput.value = "";
    exerciseKcalInput.value = "";
    saveState();
    renderAll();
    showToast("Logged " + kcal + " kcal burned");
  }

  function removeExercise(exId) {
    var day = getDayData(selectedDate);
    day.exercises = day.exercises.filter(function (ex) { return ex.id !== exId; });
    saveState();
    renderAll();
  }

  function openGoalsModal() {
    goalCaloriesInput.value = state.goals.calories;
    goalProteinInput.value = state.goals.protein;
    goalCarbsInput.value = state.goals.carbs;
    goalFatInput.value = state.goals.fat;
    goalWaterInput.value = state.goals.water;
    openModal("goals-modal");
  }

  function handleGoalsSubmit(event) {
    event.preventDefault();
    state.goals = {
      calories: clampNum(goalCaloriesInput.value, 500, 10000, DEFAULT_GOALS.calories),
      protein: clampNum(goalProteinInput.value, 0, 1000, DEFAULT_GOALS.protein),
      carbs: clampNum(goalCarbsInput.value, 0, 1000, DEFAULT_GOALS.carbs),
      fat: clampNum(goalFatInput.value, 0, 1000, DEFAULT_GOALS.fat),
      water: clampNum(goalWaterInput.value, 250, 10000, DEFAULT_GOALS.water)
    };
    saveState();
    closeModal("goals-modal");
    renderAll();
    showToast("Daily nutrition goals updated");
  }

  // Rendering
  function renderAll() {
    renderDateHeader();
    renderSummary();
    renderWater();
    renderExercises();
    renderMeals();
    renderWeeklyChart();
  }

  function renderDateHeader() {
    var today = getTodayStr();
    var yesterday = shiftDateStr(today, -1);
    var tomorrow = shiftDateStr(today, 1);

    if (selectedDate === today) {
      dateLabel.textContent = "Today";
      dateLabel.classList.remove("hidden");
    } else if (selectedDate === yesterday) {
      dateLabel.textContent = "Yesterday";
      dateLabel.classList.remove("hidden");
    } else if (selectedDate === tomorrow) {
      dateLabel.textContent = "Tomorrow";
      dateLabel.classList.remove("hidden");
    } else {
      dateLabel.classList.add("hidden");
    }

    summaryDateText.textContent = "Summary for " + formatReadableDate(selectedDate);
  }

  function getDayTotals(dateStr) {
    var day = state.days[dateStr] || { foods: [], exercises: [], water: 0 };
    var totals = { kcal: 0, protein: 0, carbs: 0, fat: 0, burned: 0 };

    day.foods.forEach(function (f) {
      var s = Number(f.servings) || 1;
      totals.kcal += (Number(f.baseKcal) || 0) * s;
      totals.protein += (Number(f.baseProtein) || 0) * s;
      totals.carbs += (Number(f.baseCarbs) || 0) * s;
      totals.fat += (Number(f.baseFat) || 0) * s;
    });

    day.exercises.forEach(function (ex) {
      totals.burned += Number(ex.kcal) || 0;
    });

    totals.kcal = Math.round(totals.kcal);
    totals.protein = roundOne(totals.protein);
    totals.carbs = roundOne(totals.carbs);
    totals.fat = roundOne(totals.fat);
    totals.burned = Math.round(totals.burned);
    totals.net = totals.kcal - totals.burned;

    return totals;
  }

  function renderSummary() {
    var totals = getDayTotals(selectedDate);
    var goal = state.goals.calories;
    var remaining = goal - totals.net;
    var ratio = goal > 0 ? Math.max(0, totals.net) / goal : 0;
    var clampedRatio = Math.min(ratio, 1);

    var dashOffset = RING_CIRCUMFERENCE * (1 - clampedRatio);
    calorieRingProgress.style.strokeDashoffset = dashOffset.toFixed(2);

    calorieRingProgress.classList.remove("ring-near", "ring-over");
    calorieStatusPill.classList.remove("status-near", "status-over");

    if (remaining < 0) {
      calorieRingProgress.classList.add("ring-over");
      calorieStatusPill.classList.add("status-over");
      calorieStatusPill.textContent = "Over goal";
      caloriesRemainingEl.textContent = Math.abs(remaining).toLocaleString();
      caloriesRemainingLabel.textContent = "kcal over";
    } else if (ratio >= 0.85) {
      calorieRingProgress.classList.add("ring-near");
      calorieStatusPill.classList.add("status-near");
      calorieStatusPill.textContent = "Near target";
      caloriesRemainingEl.textContent = remaining.toLocaleString();
      caloriesRemainingLabel.textContent = "kcal left";
    } else {
      calorieStatusPill.textContent = "On track";
      caloriesRemainingEl.textContent = remaining.toLocaleString();
      caloriesRemainingLabel.textContent = "kcal left";
    }

    statGoal.textContent = goal.toLocaleString() + " kcal";
    statConsumed.textContent = totals.kcal.toLocaleString() + " kcal";
    statBurned.textContent = totals.burned.toLocaleString() + " kcal";
    statNet.textContent = totals.net.toLocaleString() + " kcal";

    updateMacroBar(macroProteinText, macroProteinBar, totals.protein, state.goals.protein);
    updateMacroBar(macroCarbsText, macroCarbsBar, totals.carbs, state.goals.carbs);
    updateMacroBar(macroFatText, macroFatBar, totals.fat, state.goals.fat);
  }

  function updateMacroBar(textEl, barEl, value, target) {
    textEl.textContent = roundOne(value) + " / " + target + " g";
    var pct = target > 0 ? Math.min(100, (value / target) * 100) : 0;
    barEl.style.width = pct.toFixed(1) + "%";
  }

  function renderWater() {
    var day = state.days[selectedDate] || { water: 0 };
    var water = day.water || 0;
    var target = state.goals.water;
    var pct = target > 0 ? Math.round((water / target) * 100) : 0;

    waterSubtitle.textContent = water.toLocaleString() + " / " + target.toLocaleString() + " ml";
    waterPercent.textContent = pct + "%";
    waterBar.style.width = Math.min(100, pct) + "%";
  }

  function renderExercises() {
    var day = state.days[selectedDate] || { exercises: [] };
    exerciseList.innerHTML = "";

    day.exercises.forEach(function (ex) {
      var li = document.createElement("li");
      li.className = "exercise-item";

      var nameSpan = document.createElement("span");
      nameSpan.textContent = ex.name;

      var metaDiv = document.createElement("div");
      metaDiv.className = "exercise-item-meta";

      var kcalSpan = document.createElement("span");
      kcalSpan.textContent = "-" + ex.kcal + " kcal";

      var removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "exercise-remove";
      removeBtn.setAttribute("aria-label", "Remove activity");
      removeBtn.innerHTML = "&times;";
      removeBtn.addEventListener("click", function () {
        removeExercise(ex.id);
      });

      metaDiv.appendChild(kcalSpan);
      metaDiv.appendChild(removeBtn);
      li.appendChild(nameSpan);
      li.appendChild(metaDiv);
      exerciseList.appendChild(li);
    });
  }

  function renderMeals() {
    var day = state.days[selectedDate] || { foods: [] };
    mealsContainer.innerHTML = "";

    MEALS.forEach(function (meal) {
      var entries = day.foods.filter(function (f) { return f.meal === meal.id; });
      var mealTotals = entries.reduce(function (acc, f) {
        var s = Number(f.servings) || 1;
        acc.kcal += (Number(f.baseKcal) || 0) * s;
        acc.protein += (Number(f.baseProtein) || 0) * s;
        acc.carbs += (Number(f.baseCarbs) || 0) * s;
        acc.fat += (Number(f.baseFat) || 0) * s;
        return acc;
      }, { kcal: 0, protein: 0, carbs: 0, fat: 0 });

      var card = document.createElement("article");
      card.className = "meal-card";

      var header = document.createElement("div");
      header.className = "meal-header";

      var titleWrap = document.createElement("div");
      titleWrap.className = "meal-title-wrap";
      titleWrap.innerHTML =
        '<h3 class="meal-title">' + escapeHtml(meal.label) + "</h3>" +
        '<span class="meal-count">' + entries.length + "</span>";

      var totalsWrap = document.createElement("div");
      totalsWrap.className = "meal-totals";

      if (entries.length > 0) {
        totalsWrap.innerHTML =
          "<span>P " + roundOne(mealTotals.protein) + "g</span>" +
          "<span>C " + roundOne(mealTotals.carbs) + "g</span>" +
          "<span>F " + roundOne(mealTotals.fat) + "g</span>" +
          '<span class="meal-kcal-total">' + Math.round(mealTotals.kcal) + " kcal</span>";
      }

      var quickBtn = document.createElement("button");
      quickBtn.type = "button";
      quickBtn.className = "meal-quick-btn";
      quickBtn.textContent = "+ Add";
      quickBtn.addEventListener("click", function () {
        foodMealSelect.value = meal.id;
        foodNameInput.focus();
        foodForm.scrollIntoView({ behavior: "smooth", block: "center" });
      });

      totalsWrap.appendChild(quickBtn);
      header.appendChild(titleWrap);
      header.appendChild(totalsWrap);
      card.appendChild(header);

      var list = document.createElement("ul");
      list.className = "meal-list";

      if (entries.length === 0) {
        var emptyLi = document.createElement("li");
        emptyLi.className = "meal-empty";
        emptyLi.textContent = "No items logged for " + meal.label.toLowerCase() + " yet.";
        list.appendChild(emptyLi);
      } else {
        entries.forEach(function (entry) {
          var s = Number(entry.servings) || 1;
          var kcal = Math.round((Number(entry.baseKcal) || 0) * s);
          var p = roundOne((Number(entry.baseProtein) || 0) * s);
          var c = roundOne((Number(entry.baseCarbs) || 0) * s);
          var f = roundOne((Number(entry.baseFat) || 0) * s);

          var li = document.createElement("li");
          li.className = "food-entry";

          var main = document.createElement("div");
          main.className = "food-entry-main";

          var servingLabel = s !== 1 ? '<span class="food-entry-serving">&times; ' + s + "</span>" : "";
          main.innerHTML =
            '<div class="food-entry-name">' + escapeHtml(entry.name) + servingLabel + "</div>" +
            '<div class="food-entry-macros">' +
              '<span class="macro-chip-p">Protein: ' + p + "g</span>" +
              '<span class="macro-chip-c">Carbs: ' + c + "g</span>" +
              '<span class="macro-chip-f">Fat: ' + f + "g</span>" +
            "</div>";

          var right = document.createElement("div");
          right.className = "food-entry-right";

          var kcalSpan = document.createElement("span");
          kcalSpan.className = "food-entry-kcal";
          kcalSpan.textContent = kcal + " kcal";

          var actions = document.createElement("div");
          actions.className = "entry-actions";

          var dupBtn = document.createElement("button");
          dupBtn.type = "button";
          dupBtn.className = "entry-btn";
          dupBtn.textContent = "Copy";
          dupBtn.title = "Duplicate entry";
          dupBtn.addEventListener("click", function () {
            duplicateFood(entry.id);
          });

          var editBtn = document.createElement("button");
          editBtn.type = "button";
          editBtn.className = "entry-btn";
          editBtn.textContent = "Edit";
          editBtn.addEventListener("click", function () {
            startEditFood(entry.id);
          });

          var delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "entry-btn entry-btn-delete";
          delBtn.textContent = "Delete";
          delBtn.addEventListener("click", function () {
            deleteFood(entry.id);
          });

          actions.appendChild(dupBtn);
          actions.appendChild(editBtn);
          actions.appendChild(delBtn);

          right.appendChild(kcalSpan);
          right.appendChild(actions);
          li.appendChild(main);
          li.appendChild(right);
          list.appendChild(li);
        });
      }

      card.appendChild(list);
      mealsContainer.appendChild(card);
    });
  }

  function renderWeeklyChart() {
    var today = getTodayStr();
    var windowStart = shiftDateStr(today, -6);
    var anchorEnd = (selectedDate >= windowStart && selectedDate <= today) ? today : selectedDate;

    var days = [];
    var maxVal = state.goals.calories;
    var sumWithLogs = 0;
    var daysWithLogs = 0;

    for (var i = -6; i <= 0; i++) {
      var dateStr = shiftDateStr(anchorEnd, i);
      var totals = getDayTotals(dateStr);
      if (totals.kcal > maxVal) maxVal = totals.kcal;
      if (totals.kcal > 0) {
        sumWithLogs += totals.kcal;
        daysWithLogs++;
      }
      days.push({
        dateStr: dateStr,
        kcal: totals.kcal
      });
    }

    var avg = daysWithLogs > 0 ? Math.round(sumWithLogs / daysWithLogs) : 0;
    sevenDayAvg.textContent = "Avg: " + avg.toLocaleString() + " kcal";

    weeklyChart.innerHTML = "";
    days.forEach(function (d) {
      var col = document.createElement("button");
      col.type = "button";
      col.className = "chart-col";
      if (d.dateStr === selectedDate) col.classList.add("is-selected");
      if (d.kcal > state.goals.calories) col.classList.add("is-over");
      col.title = formatReadableDate(d.dateStr) + ": " + d.kcal + " kcal";

      var heightPct = maxVal > 0 ? Math.round((d.kcal / maxVal) * 100) : 0;
      if (d.kcal > 0 && heightPct < 6) heightPct = 6;

      var kcalLabel = document.createElement("span");
      kcalLabel.className = "chart-kcal";
      kcalLabel.textContent = d.kcal > 0 ? d.kcal : "-";

      var barWrap = document.createElement("div");
      barWrap.className = "chart-bar-wrap";

      var bar = document.createElement("div");
      bar.className = "chart-bar";
      bar.style.height = heightPct + "%";

      var dayLabel = document.createElement("span");
      dayLabel.className = "chart-day";
      dayLabel.textContent = getShortWeekday(d.dateStr);

      barWrap.appendChild(bar);
      col.appendChild(kcalLabel);
      col.appendChild(barWrap);
      col.appendChild(dayLabel);

      col.addEventListener("click", function () {
        selectedDate = d.dateStr;
        datePicker.value = selectedDate;
        resetFoodForm();
        renderAll();
      });

      weeklyChart.appendChild(col);
    });
  }

  function renderSearchResults() {
    var query = foodSearchInput.value.trim().toLowerCase();
    var allFoods = getAllLibraryFoods();
    var matches = query
      ? allFoods.filter(function (f) { return f.name.toLowerCase().indexOf(query) !== -1; })
      : allFoods.slice(0, 8);

    searchResults.innerHTML = "";
    if (matches.length === 0) {
      searchResults.classList.add("hidden");
      return;
    }

    matches.slice(0, 10).forEach(function (food) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-result-item";

      btn.innerHTML =
        '<div>' +
          '<div class="search-result-name">' + escapeHtml(food.name) + "</div>" +
          '<div class="search-result-meta">P ' + food.protein + "g &middot; C " + food.carbs + "g &middot; F " + food.fat + "g</div>" +
        "</div>" +
        '<div class="food-entry-kcal">' + food.kcal + " kcal</div>";

      btn.addEventListener("click", function () {
        populateFormFromFood(food);
        searchResults.classList.add("hidden");
        foodSearchInput.value = "";
      });

      searchResults.appendChild(btn);
    });

    searchResults.classList.remove("hidden");
  }

  function populateFormFromFood(food) {
    resetFoodForm();
    foodNameInput.value = food.name;
    foodKcalInput.value = food.kcal;
    foodProteinInput.value = food.protein;
    foodCarbsInput.value = food.carbs;
    foodFatInput.value = food.fat;
    foodServingsInput.value = "1";
    foodServingsInput.focus();
    foodServingsInput.select();
  }

  function renderLibraryList() {
    var query = libraryFilterInput.value.trim().toLowerCase();
    var foods = getAllLibraryFoods().filter(function (f) {
      return !query || f.name.toLowerCase().indexOf(query) !== -1;
    });

    libraryList.innerHTML = "";
    if (foods.length === 0) {
      var empty = document.createElement("p");
      empty.className = "meal-empty";
      empty.textContent = "No matching foods found.";
      libraryList.appendChild(empty);
      return;
    }

    foods.forEach(function (food) {
      var row = document.createElement("div");
      row.className = "library-item";

      var info = document.createElement("div");
      info.className = "library-item-info";
      info.innerHTML =
        '<div class="library-item-title">' +
          "<span>" + escapeHtml(food.name) + "</span>" +
          (food.isCustom ? '<span class="custom-badge">Saved</span>' : "") +
        "</div>" +
        '<div class="library-item-meta">' +
          food.kcal + " kcal &middot; P " + food.protein + "g &middot; C " + food.carbs + "g &middot; F " + food.fat + "g" +
        "</div>";

      var actions = document.createElement("div");
      actions.className = "library-item-actions";

      var addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-primary btn-sm";
      addBtn.textContent = "+ Add";
      addBtn.addEventListener("click", function () {
        var day = getDayData(selectedDate);
        var meal = libraryMealSelect.value;
        day.foods.push({
          id: makeId("food"),
          name: food.name,
          meal: meal,
          baseKcal: food.kcal,
          baseProtein: food.protein,
          baseCarbs: food.carbs,
          baseFat: food.fat,
          servings: 1,
          createdAt: Date.now()
        });
        saveState();
        renderAll();
        showToast("Added " + food.name + " to " + meal);
      });

      actions.appendChild(addBtn);

      if (food.isCustom) {
        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn btn-ghost btn-sm";
        delBtn.textContent = "Remove";
        delBtn.addEventListener("click", function () {
          state.customFoods = state.customFoods.filter(function (c) { return c.id !== food.id; });
          saveState();
          renderLibraryList();
          showToast("Removed from saved foods");
        });
        actions.appendChild(delBtn);
      }

      row.appendChild(info);
      row.appendChild(actions);
      libraryList.appendChild(row);
    });
  }

  // Data Export / Import / Sample / Clear
  function exportDataAsJson() {
    var payload = JSON.stringify(state, null, 2);
    var blob = new Blob([payload], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "caloriepulse-backup-" + getTodayStr() + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Backup exported");
  }

  function importDataFromJson(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;

    var reader = new FileReader();
    reader.onload = function (e) {
      try {
        var parsed = JSON.parse(e.target.result);
        state = normalizeState(parsed);
        saveState();
        closeModal("data-modal");
        renderAll();
        showToast("Backup imported successfully");
      } catch (err) {
        showToast("Invalid JSON backup file");
      }
      importJsonInput.value = "";
    };
    reader.readAsText(file);
  }

  function loadSampleWeek() {
    var today = getTodayStr();
    var sampleMeals = [
      { name: "Rolled Oats (1/2 cup dry)", meal: "breakfast", baseKcal: 150, baseProtein: 5, baseCarbs: 27, baseFat: 3, servings: 1 },
      { name: "Whole Egg (1 large)", meal: "breakfast", baseKcal: 72, baseProtein: 6.3, baseCarbs: 0.4, baseFat: 4.8, servings: 2 },
      { name: "Banana (1 medium)", meal: "breakfast", baseKcal: 105, baseProtein: 1.3, baseCarbs: 27, baseFat: 0.4, servings: 1 },
      { name: "Chicken Breast Grilled (150g)", meal: "lunch", baseKcal: 248, baseProtein: 46.5, baseCarbs: 0, baseFat: 5.4, servings: 1 },
      { name: "Cooked Brown Rice (1 cup)", meal: "lunch", baseKcal: 216, baseProtein: 5, baseCarbs: 45, baseFat: 1.8, servings: 1 },
      { name: "Steamed Broccoli (1 cup)", meal: "lunch", baseKcal: 55, baseProtein: 3.7, baseCarbs: 11.2, baseFat: 0.6, servings: 1 },
      { name: "Atlantic Salmon Cooked (150g)", meal: "dinner", baseKcal: 312, baseProtein: 34, baseCarbs: 0, baseFat: 18.5, servings: 1 },
      { name: "Baked Sweet Potato (150g)", meal: "dinner", baseKcal: 135, baseProtein: 3, baseCarbs: 31, baseFat: 0.2, servings: 1 },
      { name: "Greek Yogurt Nonfat (170g)", meal: "snacks", baseKcal: 100, baseProtein: 17, baseCarbs: 6, baseFat: 0.7, servings: 1 },
      { name: "Almonds (28g / ~23 nuts)", meal: "snacks", baseKcal: 164, baseProtein: 6, baseCarbs: 6.1, baseFat: 14.2, servings: 1 }
    ];

    for (var offset = -6; offset <= 0; offset++) {
      var dStr = shiftDateStr(today, offset);
      var count = offset === 0 ? 6 : (8 + ((Math.abs(offset) * 3) % 3));
      var foods = sampleMeals.slice(0, count).map(function (item, idx) {
        return Object.assign({}, item, {
          id: makeId("food-" + idx),
          createdAt: Date.now()
        });
      });
      state.days[dStr] = {
        foods: foods,
        exercises: offset % 2 === 0 ? [{ id: makeId("ex"), name: "30m brisk walk", kcal: 160 }] : [],
        water: 1500 + ((Math.abs(offset) % 3) * 250)
      };
    }

    selectedDate = today;
    datePicker.value = today;
    saveState();
    closeModal("data-modal");
    renderAll();
    showToast("Sample week loaded");
  }

  function clearAllData() {
    if (!window.confirm("Erase all logged meals, activity, water, custom foods, and reset goals?")) {
      return;
    }
    state = createInitialState();
    saveState();
    resetFoodForm();
    closeModal("data-modal");
    renderAll();
    showToast("All browser data erased");
  }

  // Helpers
  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.add("hidden");
    }, 2600);
  }

  function getTodayStr() {
    var now = new Date();
    return formatDateInput(now);
  }

  function formatDateInput(dateObj) {
    var y = dateObj.getFullYear();
    var m = String(dateObj.getMonth() + 1).padStart(2, "0");
    var d = String(dateObj.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function parseDateStr(dateStr) {
    var parts = dateStr.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function shiftDateStr(dateStr, daysDelta) {
    var dt = parseDateStr(dateStr);
    dt.setDate(dt.getDate() + daysDelta);
    return formatDateInput(dt);
  }

  function formatReadableDate(dateStr) {
    var dt = parseDateStr(dateStr);
    return dt.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function getShortWeekday(dateStr) {
    var dt = parseDateStr(dateStr);
    return dt.toLocaleDateString(undefined, { weekday: "short" });
  }

  function roundOne(num) {
    return Math.round((Number(num) || 0) * 10) / 10;
  }

  function clampNum(val, min, max, fallback) {
    var n = Number(val);
    if (isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function makeId(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();
