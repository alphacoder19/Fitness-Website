const STORAGE_KEY = "pulseforge-user";

const workoutLibrary = {
  chest: [
    { name: "Incline Dumbbell Press", focus: "Upper chest power", base: 70 },
    { name: "Push-Up Tempo Set", focus: "Chest activation", base: 62 },
    { name: "Cable Fly", focus: "Controlled stretch", base: 58 },
    { name: "Chest Dips", focus: "Finisher burn", base: 76 }
  ],
  back: [
    { name: "Lat Pulldown", focus: "Width and control", base: 72 },
    { name: "Seated Row", focus: "Mid-back squeeze", base: 68 },
    { name: "Single-Arm Row", focus: "Balance and drive", base: 65 },
    { name: "Face Pull", focus: "Rear-chain posture", base: 55 }
  ],
  legs: [
    { name: "Goblet Squat", focus: "Quad and glute strength", base: 75 },
    { name: "Romanian Deadlift", focus: "Hamstring hinge", base: 72 },
    { name: "Walking Lunge", focus: "Stability and drive", base: 66 },
    { name: "Calf Raise", focus: "Ankle strength", base: 52 }
  ],
  shoulders: [
    { name: "Dumbbell Shoulder Press", focus: "Overhead power", base: 69 },
    { name: "Lateral Raise", focus: "Side delt shape", base: 56 },
    { name: "Arnold Press", focus: "Full shoulder sweep", base: 64 },
    { name: "Rear Delt Fly", focus: "Posture balance", base: 54 }
  ],
  arms: [
    { name: "Barbell Curl", focus: "Biceps load", base: 61 },
    { name: "Hammer Curl", focus: "Forearm and grip", base: 58 },
    { name: "Triceps Pushdown", focus: "Lockout strength", base: 63 },
    { name: "Overhead Extension", focus: "Long-head stretch", base: 57 }
  ],
  core: [
    { name: "Cable Crunch", focus: "Loaded core flexion", base: 60 },
    { name: "Dead Bug", focus: "Deep core control", base: 48 },
    { name: "Hanging Knee Raise", focus: "Lower ab drive", base: 64 },
    { name: "Plank Reach", focus: "Anti-rotation strength", base: 52 }
  ],
  "full body": [
    { name: "Kettlebell Swing", focus: "Explosive hinge", base: 71 },
    { name: "Thruster", focus: "Leg-to-press power", base: 76 },
    { name: "Renegade Row", focus: "Core with pull", base: 67 },
    { name: "Burpee Stepback", focus: "Conditioning finisher", base: 62 }
  ]
};

const levelMap = {
  beginner: { sets: "2-3", reps: "10-12", intensity: "Base Builder", duration: 35 },
  intermediate: { sets: "3-4", reps: "8-12", intensity: "Progressive Push", duration: 48 },
  advanced: { sets: "4-5", reps: "6-10", intensity: "High Output", duration: 62 }
};

const loginForm = document.getElementById("login-form");
const profileForm = document.getElementById("profile-form");
const authPanel = document.getElementById("auth-panel");
const profilePanel = document.getElementById("profile-panel");
const dashboardPanel = document.getElementById("dashboard-panel");
const editProfileBtn = document.getElementById("edit-profile-btn");
const logoutBtn = document.getElementById("logout-btn");

const welcomeTitle = document.getElementById("welcome-title");
const dashboardSubtitle = document.getElementById("dashboard-subtitle");
const targetOutput = document.getElementById("target-output");
const intensityOutput = document.getElementById("intensity-output");
const bmiOutput = document.getElementById("bmi-output");
const durationOutput = document.getElementById("duration-output");
const workoutChart = document.getElementById("workout-chart");
const coachNotes = document.getElementById("coach-notes");

const isValidIdentity = (value) => {
  const trimmed = value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobilePattern = /^\d{10,15}$/;
  return emailPattern.test(trimmed) || mobilePattern.test(trimmed);
};

const saveUser = (user) => localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
const clearUser = () => localStorage.removeItem(STORAGE_KEY);
const loadUser = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

const showPanel = (panel) => {
  [authPanel, profilePanel, dashboardPanel].forEach((section) => {
    section.classList.add("hidden");
  });
  panel.classList.remove("hidden");
  panel.classList.add("reveal");
};

const getBMI = (weight, height) => {
  const heightInMeters = height / 100;
  return (weight / (heightInMeters * heightInMeters)).toFixed(1);
};

const getIntensityScore = (base, strength, age) => {
  const strengthBoost = strength === "advanced" ? 12 : strength === "intermediate" ? 6 : 0;
  const ageAdjustment = age >= 45 ? -6 : age <= 22 ? 4 : 0;
  return Math.max(35, Math.min(96, base + strengthBoost + ageAdjustment));
};

const buildNotes = (profile, bmi) => {
  const hydration =
    Number(bmi) >= 25
      ? "Keep rest periods at 60-75 seconds and include brisk cooldown walking."
      : "Hydrate between blocks and keep rest periods around 45-60 seconds.";

  const strengthNote =
    profile.strength === "beginner"
      ? "Prioritize clean form and stop each set with 2 reps left in reserve."
      : profile.strength === "intermediate"
        ? "Push the last work set with intent, but keep technique crisp."
        : "Use one top set near your limit, then back-off sets for volume.";

  return [
    { tag: "Warm-up", text: `Start with 5-7 minutes of mobility for ${profile.targetMuscle} and light cardio.` },
    { tag: "Execution", text: strengthNote },
    { tag: "Recovery", text: hydration }
  ];
};

const buildWorkout = (profile) => {
  const level = levelMap[profile.strength];
  const list = workoutLibrary[profile.targetMuscle] || workoutLibrary["full body"];
  const bmi = getBMI(profile.weight, profile.height);
  const intensityBase = profile.strength === "advanced" ? 8 : profile.strength === "intermediate" ? 0 : -5;
  const sessionMinutes = level.duration + (profile.targetMuscle === "legs" ? 6 : 0) + (profile.age > 40 ? 4 : 0);

  return {
    bmi,
    duration: `${sessionMinutes} min`,
    intensity: level.intensity,
    exercises: list.map((exercise, index) => ({
      ...exercise,
      prescription: `${level.sets} sets x ${level.reps} reps`,
      effort: getIntensityScore(exercise.base + intensityBase - index * 2, profile.strength, profile.age)
    })),
    notes: buildNotes(profile, bmi)
  };
};

const renderDashboard = (profile) => {
  const result = buildWorkout(profile);

  welcomeTitle.textContent = `${profile.name}'s Dashboard`;
  dashboardSubtitle.textContent = `Prepared for a ${profile.strength} ${profile.targetMuscle} day using your age, height, and weight details.`;
  targetOutput.textContent = profile.targetMuscle.toUpperCase();
  intensityOutput.textContent = `Intensity level: ${result.intensity}`;
  bmiOutput.textContent = result.bmi;
  durationOutput.textContent = result.duration;

  workoutChart.innerHTML = "";
  coachNotes.innerHTML = "";

  result.exercises.forEach((exercise) => {
    const row = document.createElement("div");
    row.className = "workout-row";
    row.innerHTML = `
      <div>
        <div class="exercise-name">${exercise.name}</div>
        <div class="exercise-meta">${exercise.focus}</div>
      </div>
      <div class="exercise-meta">${exercise.prescription}</div>
      <div class="bar-track" aria-label="${exercise.name} intensity">
        <div class="bar-fill" style="width:${exercise.effort}%"></div>
      </div>
    `;
    workoutChart.appendChild(row);
  });

  result.notes.forEach((note) => {
    const item = document.createElement("li");
    item.innerHTML = `<span>${note.tag}</span>${note.text}`;
    coachNotes.appendChild(item);
  });

  showPanel(dashboardPanel);
};

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const identity = document.getElementById("login-input").value;
  const password = document.getElementById("password-input").value.trim();

  if (!isValidIdentity(identity)) {
    window.alert("Please enter a valid email address or mobile number.");
    return;
  }

  if (password.length < 4) {
    window.alert("Please enter a password with at least 4 characters.");
    return;
  }

  const existing = loadUser() || {};
  const user = {
    ...existing,
    identity: identity.trim(),
    password
  };

  saveUser(user);
  showPanel(profilePanel);

  if (user.name) {
    document.getElementById("name").value = user.name;
    document.getElementById("weight").value = user.weight || "";
    document.getElementById("age").value = user.age || "";
    document.getElementById("height").value = user.height || "";
    document.getElementById("strength").value = user.strength || "";
    document.getElementById("target-muscle").value = user.targetMuscle || "";
  }
});

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const profile = {
    ...(loadUser() || {}),
    name: document.getElementById("name").value.trim(),
    weight: Number(document.getElementById("weight").value),
    age: Number(document.getElementById("age").value),
    height: Number(document.getElementById("height").value),
    strength: document.getElementById("strength").value,
    targetMuscle: document.getElementById("target-muscle").value
  };

  if (!profile.name || !profile.weight || !profile.age || !profile.height || !profile.strength || !profile.targetMuscle) {
    window.alert("Please complete all profile fields before building your workout.");
    return;
  }

  saveUser(profile);
  renderDashboard(profile);
});

editProfileBtn.addEventListener("click", () => {
  showPanel(profilePanel);
});

logoutBtn.addEventListener("click", () => {
  clearUser();
  loginForm.reset();
  profileForm.reset();
  showPanel(authPanel);
});

window.addEventListener("load", () => {
  const user = loadUser();
  if (!user) {
    showPanel(authPanel);
    return;
  }

  if (user.name && user.weight && user.age && user.height && user.strength && user.targetMuscle) {
    renderDashboard(user);
    return;
  }

  showPanel(profilePanel);
});
