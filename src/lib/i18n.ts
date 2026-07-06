export type Lang = "ru" | "en" | "de";

/**
 * Deliberately "ru", not the global CLAUDE.md default of German-primary.
 * During planning the user was asked explicitly: "your global rule says
 * German-primary, but the mockup and your own workout data are RU/EN - what's
 * right for this personal app?" The user chose "RU + EN + DE" over the
 * offered "DE + EN (per global rule)" option - a deliberate, informed
 * override for this specific project (the source design mockup and the
 * user's own authored workout notes are in Russian). A toggle to DE/EN is
 * one tap away either way. See docs/plans/2026-07-03-training-app-overload-mvp.md.
 */
export const DEFAULT_LANG: Lang = "ru";

/**
 * UI-chrome dictionary only (tabs, buttons, section labels) - ported from
 * the design mockup's `tt()` and extended with German. Data-derived display
 * strings (a workout's focus/goal) are NOT here - they are transcribed as
 * {ru, en, de} triples directly in seed-data.ts (Task 4). Free-form
 * user-authored prose (coach notes, feedback, next-target text) is stored
 * and rendered as-authored in every language - it is content, not chrome,
 * and is never machine-translated by this app.
 */
export interface Dictionary {
  next_up: string;
  planned: string;
  history: string;
  workout: string;
  exercises: string;
  sets: string;
  week: string;
  vol_unit: string;
  record_btn: string;
  repeat_btn: string;
  start_this: string;
  save: string;
  finish_btn: string;
  saved: string;
  set_word: string;
  target: string;
  last: string;
  weight: string;
  reps: string;
  diagnostic: string;
  v_steppers: string;
  v_prefill: string;
  v_chips: string;
  tab_log: string;
  tab_analytics: string;
  tab_plan: string;
  detail_notes: string;
  sec_body: string;
  goal: string;
  togo: string;
  sec_volume: string;
  sec_balance: string;
  sec_overload: string;
  overload_hint: string;
  need_data: string;
  sec_activity: string;
  sec_preworkout: string;
  error_invalid_payload: string;
  error_save_failed: string;
  sec_nutrition: string;
  sec_recovery: string;
  gaps: string;
  rules: string;
  front: string;
  back: string;
  upper: string;
  lower: string;
  no_plan: string;
  rec_title: string;
  rec_focus: string;
  rec_reason_stale: string;
  rec_reason_low: string;
  rec_reason_balance: string;
  rec_suggested: string;
  rec_try: string;
  rec_days_ago: string;
  rec_need_data: string;
  rec_bal_back: string;
  rec_bal_front: string;
  rec_bal_lower: string;
  rec_bal_upper: string;
  rec_start_manual: string;
  manual_title: string;
  manual_start: string;
  log_freely: string;
  add_exercise: string;
  add_set: string;
  exercise_name: string;
  exercise_placeholder: string;
  muscle_group: string;
  unit_label: string;
  note_label: string;
  note_placeholder: string;
  remove: string;
  empty_exercise_hint: string;
}

const DICTIONARIES: Record<Lang, Dictionary> = {
  ru: {
    next_up: "Следующая",
    planned: "Запланировано",
    history: "История",
    workout: "Тренировка",
    exercises: "упр.",
    sets: "подх.",
    week: "Неделя",
    vol_unit: "усл. тоннаж",
    record_btn: "Записать",
    repeat_btn: "Повторить эту тренировку",
    start_this: "Начать эту тренировку",
    save: "Готово",
    finish_btn: "Завершить",
    saved: "Тренировка сохранена ✓",
    set_word: "Подход",
    target: "цель",
    last: "прошлое",
    weight: "Вес",
    reps: "Повторы",
    diagnostic: "Первый подход - диагностический",
    v_steppers: "Кнопки",
    v_prefill: "Поля",
    v_chips: "Чипы",
    tab_log: "Журнал",
    tab_analytics: "Аналитика",
    tab_plan: "План",
    detail_notes: "Заметки тренера",
    sec_body: "Вес тела",
    goal: "цель",
    togo: "до цели",
    sec_volume: "Объём по группам",
    sec_balance: "Баланс тела",
    sec_overload: "Прогресс нагрузки",
    overload_hint: "Рабочий вес по упражнениям",
    need_data: "нужны данные",
    sec_activity: "Активность",
    sec_preworkout: "Предтрен",
    error_invalid_payload: "Некоторые введённые значения некорректны",
    error_save_failed: "Не удалось сохранить тренировку",
    sec_nutrition: "Питание",
    sec_recovery: "Восстановление и кардио",
    gaps: "Закрываем пробелы",
    rules: "Правила тренировки",
    front: "Перед",
    back: "Зад",
    upper: "Верх",
    lower: "Низ",
    no_plan: "Нет запланированной тренировки",
    rec_title: "Рекомендация",
    rec_focus: "Стоит потренировать",
    rec_reason_stale: "давно не тренировали",
    rec_reason_low: "низкий объём",
    rec_reason_balance: "для баланса",
    rec_suggested: "Попробуйте",
    rec_try: "цель",
    rec_days_ago: "дн. назад",
    rec_need_data: "Завершите хотя бы одну тренировку, чтобы получить рекомендацию",
    rec_bal_back: "Добавьте больше упражнений на спину",
    rec_bal_front: "Добавьте больше упражнений на переднюю часть тела",
    rec_bal_lower: "Добавьте больше упражнений на низ тела",
    rec_bal_upper: "Добавьте больше упражнений на верх тела",
    rec_start_manual: "Тренировка по своему выбору",
    manual_title: "Своя тренировка",
    manual_start: "Начать свою тренировку",
    log_freely: "или тренировка по своему выбору",
    add_exercise: "+ Добавить упражнение",
    add_set: "+ Добавить подход",
    exercise_name: "Упражнение",
    exercise_placeholder: "Название упражнения",
    muscle_group: "Группа мышц",
    unit_label: "Единица",
    note_label: "Комментарий",
    note_placeholder: "Заметка к подходу",
    remove: "Удалить",
    empty_exercise_hint: "Добавьте упражнение, чтобы начать",
  },
  en: {
    next_up: "Next up",
    planned: "Planned",
    history: "History",
    workout: "Workout",
    exercises: "ex.",
    sets: "sets",
    week: "Week",
    vol_unit: "tonnage",
    record_btn: "Log workout",
    repeat_btn: "Repeat this workout",
    start_this: "Start this workout",
    save: "Done",
    finish_btn: "Finish",
    saved: "Workout saved ✓",
    set_word: "Set",
    target: "target",
    last: "last",
    weight: "Weight",
    reps: "Reps",
    diagnostic: "First set - diagnostic",
    v_steppers: "Steppers",
    v_prefill: "Fields",
    v_chips: "Chips",
    tab_log: "Journal",
    tab_analytics: "Analytics",
    tab_plan: "Plan",
    detail_notes: "Coach notes",
    sec_body: "Body weight",
    goal: "goal",
    togo: "to go",
    sec_volume: "Volume by muscle",
    sec_balance: "Body balance",
    sec_overload: "Progressive overload",
    overload_hint: "Top working weight per lift",
    need_data: "need data",
    sec_activity: "Activity",
    sec_preworkout: "Pre-workout",
    error_invalid_payload: "Some of the values entered are invalid",
    error_save_failed: "Failed to save workout",
    sec_nutrition: "Nutrition",
    sec_recovery: "Recovery & cardio",
    gaps: "Closing the gaps",
    rules: "Workout rules",
    front: "Front",
    back: "Back",
    upper: "Upper",
    lower: "Lower",
    no_plan: "No workout planned yet",
    rec_title: "Recommendation",
    rec_focus: "Worth training",
    rec_reason_stale: "not trained in a while",
    rec_reason_low: "low volume",
    rec_reason_balance: "for balance",
    rec_suggested: "Try",
    rec_try: "target",
    rec_days_ago: "days ago",
    rec_need_data: "Finish at least one workout to get a recommendation",
    rec_bal_back: "Add more back exercises",
    rec_bal_front: "Add more front-body exercises",
    rec_bal_lower: "Add more lower-body exercises",
    rec_bal_upper: "Add more upper-body exercises",
    rec_start_manual: "Freestyle workout",
    manual_title: "Freestyle workout",
    manual_start: "Start manual workout",
    log_freely: "or log freely",
    add_exercise: "+ Add exercise",
    add_set: "+ Add set",
    exercise_name: "Exercise",
    exercise_placeholder: "Exercise name",
    muscle_group: "Muscle group",
    unit_label: "Unit",
    note_label: "Comment",
    note_placeholder: "Note for this set",
    remove: "Remove",
    empty_exercise_hint: "Add an exercise to get started",
  },
  de: {
    next_up: "Nächstes",
    planned: "Geplant",
    history: "Verlauf",
    workout: "Training",
    exercises: "Üb.",
    sets: "Sätze",
    week: "Woche",
    vol_unit: "Tonnage",
    record_btn: "Training loggen",
    repeat_btn: "Dieses Training wiederholen",
    start_this: "Dieses Training starten",
    save: "Fertig",
    finish_btn: "Abschließen",
    saved: "Training gespeichert ✓",
    set_word: "Satz",
    target: "Ziel",
    last: "letztes",
    weight: "Gewicht",
    reps: "Wdh.",
    diagnostic: "Erster Satz ist diagnostisch",
    v_steppers: "Tasten",
    v_prefill: "Felder",
    v_chips: "Chips",
    tab_log: "Journal",
    tab_analytics: "Analyse",
    tab_plan: "Plan",
    detail_notes: "Trainer-Notizen",
    sec_body: "Körpergewicht",
    goal: "Ziel",
    togo: "bis zum Ziel",
    sec_volume: "Volumen nach Muskelgruppe",
    sec_balance: "Körperbalance",
    sec_overload: "Progressive Überlastung",
    overload_hint: "Top-Arbeitsgewicht pro Übung",
    need_data: "Daten fehlen",
    sec_activity: "Aktivität",
    sec_preworkout: "Pre-Workout",
    error_invalid_payload: "Einige eingegebene Werte sind ungültig",
    error_save_failed: "Training konnte nicht gespeichert werden",
    sec_nutrition: "Ernährung",
    sec_recovery: "Erholung & Cardio",
    gaps: "Lücken schließen",
    rules: "Trainingsregeln",
    front: "Vorne",
    back: "Hinten",
    upper: "Oben",
    lower: "Unten",
    no_plan: "Kein Training geplant",
    rec_title: "Empfehlung",
    rec_focus: "Empfehlenswert",
    rec_reason_stale: "lange nicht trainiert",
    rec_reason_low: "geringes Volumen",
    rec_reason_balance: "für die Balance",
    rec_suggested: "Versuch",
    rec_try: "Ziel",
    rec_days_ago: "Tage her",
    rec_need_data: "Schließe mindestens ein Training ab, um eine Empfehlung zu erhalten",
    rec_bal_back: "Mehr Rückenübungen einbauen",
    rec_bal_front: "Mehr Übungen für die Körpervorderseite einbauen",
    rec_bal_lower: "Mehr Übungen für den Unterkörper einbauen",
    rec_bal_upper: "Mehr Übungen für den Oberkörper einbauen",
    rec_start_manual: "Freies Training",
    manual_title: "Freies Training",
    manual_start: "Freies Training starten",
    log_freely: "oder frei loggen",
    add_exercise: "+ Übung hinzufügen",
    add_set: "+ Satz hinzufügen",
    exercise_name: "Übung",
    exercise_placeholder: "Name der Übung",
    muscle_group: "Muskelgruppe",
    unit_label: "Einheit",
    note_label: "Kommentar",
    note_placeholder: "Notiz zu diesem Satz",
    remove: "Entfernen",
    empty_exercise_hint: "Füge eine Übung hinzu, um zu beginnen",
  },
};

export function dict(lang: Lang): Dictionary {
  return DICTIONARIES[lang];
}
