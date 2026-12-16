(() => {
    "use strict";

    /* =================================
       ELEMENTS
    ================================= */
    const storyScreen = document.getElementById("story-screen");
    const storyIntro = document.getElementById("story-intro");
    const nameInput = document.getElementById("player-name");
    const startButton = document.getElementById("start-story");
    const continueButton = document.getElementById("continue-game");
    const customizationScreen = document.getElementById("customization-screen");
    const characterPreview = document.getElementById("character-preview");
    const genderButtons = document.querySelectorAll(".gender-option");
    const confirmCharacterButton = document.getElementById("confirm-character");
    const cinematicScreen = document.getElementById("cinematic-screen");
    const cinematicText = document.getElementById("cinematic-dialogue-text");
    const cinematicCharacter = document.getElementById("cinematic-character");
    const nextCinematicButton = document.getElementById("next-cinematic");
    const cinematicPauseButton = document.getElementById("cinematic-pause");
    const hospitalScene = document.getElementById("hospital-scene");
    const hospitalRoom = document.getElementById("hospital-room");
    const doctor = document.querySelector(".doctor");
    const nurse = document.querySelector(".nurse");
    const patient = document.querySelector(".patient");
    const monitor = document.querySelector(".monitor");
    const patientFile = document.querySelector(".patient-file");
    const welcomePlayer = document.getElementById("welcome-player");
    const hospitalPauseButton = document.getElementById("hospital-pause");
    const pauseOverlay = document.getElementById("pause-overlay");
    const resumeButton = document.getElementById("resume-game");
    const exitButton = document.getElementById("exit-game");
    const erDialogue = document.getElementById("er-dialogue");
    const erSpeakerAvatar = document.getElementById("er-speaker-avatar");
    const erSpeakerName = document.getElementById("er-speaker-name");
    const erDialogueText = document.getElementById("er-dialogue-text");
    const nextErDialogueButton = document.getElementById("next-er-dialogue");
    const vitalsPanel = document.getElementById("vitals-panel");
    const movementHint = document.getElementById("movement-hint");

    /* =================================
       GAME DATA AND SAVE
    ================================= */
    const SAVE_KEY = "medquest_dka_save_v2";
    const OLD_SAVE_KEY = "medquest_dka_save_v1";

    const dialogueLines = [
        "فردا اولین شیفت طرحته... بالاخره زمانش رسید...",
        "سال‌ها درس خوندی تا به اینجا برسی.",
        "امیدوارم فردا روز آرومی باشه!",
        "صبح روز بعد... بیمارستان طرح‌آباد",
        "دکتر! سریع بیاین! یک بیمار بدحال داریم!"
    ];

    // ترتیب صحنه اورژانس؛ متن‌ها مطابق دیالوگ‌های تأییدشده کاربر هستند.
    const erDialogueSteps = [
        {
            speaker: "nurse",
            text: () => `دکتر ${playerName}، بیمارمون یه پسر ۱۷ ساله‌ست که از مدرسه آوردنش. از دیروز دچار تهوع، استفراغ و درد شدید شکم شده. هوشیاره، ولی بدحال و توکسیک به نظر می‌رسه. سابقه بیماری خاصی نداره و شواهدی از تروما هم دیده نمی‌شه.`,
            showVitals: false
        },
        {
            speaker: "doctor",
            text: () => "علائم حیاتیش چطوره؟",
            showVitals: false
        },
        {
            speaker: "nurse",
            text: () => "علائم حیاتیش به این صورته دکتر.",
            showVitals: true
        },
        {
            speaker: "doctor",
            text: () => `سلام، من دکتر ${playerName} هستم. چی شد که اومدی اورژانس؟`,
            showVitals: false
        },
        {
            speaker: "patient",
            text: () => "تشنه‌ام... خسته‌ام دکتر... لاغر شدم... دلم... دلم درد می‌کنه...",
            showVitals: false
        }
    ];

    let playerName = "";
    let selectedGender = "male";
    let x = 50;
    let y = 78;
    let currentDialogue = 0;
    let gameStage = "intro";
    let erCinematicStep = 0;
    let erCinematicSeen = false;
    let isPaused = false;
    let walkAnimation = null;
    let scriptedAnimation = null;
    let interactionLocked = false;
    let pendingAfterPause = null;

    const speed = 3;
    const obstacles = [
        [3, 5, 18, 48], [19, 26, 30, 52], [41, 34, 56, 62],
        [55, 25, 65, 50], [67, 27, 98, 54], [79, 47, 90, 63],
        [69, 68, 98, 96], [3, 65, 16, 96]
    ];

    function getDoctorEmoji() {
        return selectedGender === "female" ? "👩‍⚕️" : "👨‍⚕️";
    }

    function saveGame() {
        const data = {
            playerName, selectedGender, x, y, currentDialogue, gameStage,
            erCinematicStep, erCinematicSeen
        };
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(data));
            updateContinueButton();
        } catch (error) {
            console.error("ذخیره بازی انجام نشد:", error);
        }
    }

    function getSavedGame() {
        try {
            let raw = localStorage.getItem(SAVE_KEY);
            if (!raw) raw = localStorage.getItem(OLD_SAVE_KEY);
            if (!raw) return null;
            const saved = JSON.parse(raw);
            // سازگاری با نسخه قبلی ذخیره‌ها
            if (saved.gameStage === "hospital" && saved.erCinematicSeen === undefined) {
                saved.erCinematicSeen = true;
            }
            return saved;
        } catch (error) {
            console.error("بازی ذخیره‌شده قابل خواندن نیست:", error);
            return null;
        }
    }

    function updateContinueButton() {
        if (continueButton) continueButton.hidden = !getSavedGame();
    }

    function clearSavedGame() {
        localStorage.removeItem(SAVE_KEY);
        localStorage.removeItem(OLD_SAVE_KEY);
        updateContinueButton();
    }

    /* =================================
       CHARACTER SELECTION
    ================================= */
    function updateCharacterPreview() {
        characterPreview.textContent = getDoctorEmoji();
    }

    genderButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedGender = button.dataset.gender;
            genderButtons.forEach(item => {
                const selected = item === button;
                item.classList.toggle("selected", selected);
                item.setAttribute("aria-pressed", String(selected));
            });
            updateCharacterPreview();
        });
    });

    /* =================================
       SCREEN MANAGEMENT
    ================================= */
    function showIntro() {
        storyScreen.hidden = false;
        storyIntro.hidden = false;
        customizationScreen.hidden = true;
        cinematicScreen.hidden = true;
        hospitalScene.hidden = true;
        pauseOverlay.hidden = true;
    }

    function showCustomization() {
        storyScreen.hidden = false;
        storyIntro.hidden = true;
        customizationScreen.hidden = false;
        cinematicScreen.hidden = true;
        hospitalScene.hidden = true;
        updateCharacterPreview();
    }

    function showCinematic() {
        storyScreen.hidden = false;
        storyIntro.hidden = true;
        customizationScreen.hidden = true;
        cinematicScreen.hidden = false;
        hospitalScene.hidden = true;
        renderIntroDialogue();
    }

    function showHospital() {
        storyScreen.hidden = true;
        hospitalScene.hidden = false;
        doctor.textContent = getDoctorEmoji();
        welcomePlayer.textContent = playerName ? `دکتر ${playerName}` : "پزشک اورژانس";
        updateDoctorPosition();
        updateContinueButton();
    }

    /* =================================
       START AND CONTINUE
    ================================= */
    startButton.addEventListener("click", () => {
        playerName = nameInput.value.trim();
        if (!playerName) {
            alert("لطفاً اول اسمت رو وارد کن.");
            nameInput.focus();
            return;
        }
        selectedGender = "male";
        x = 50; y = 78;
        currentDialogue = 0;
        erCinematicStep = 0;
        erCinematicSeen = false;
        gameStage = "customization";
        genderButtons.forEach(button => {
            const selected = button.dataset.gender === "male";
            button.classList.toggle("selected", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
        updateCharacterPreview();
        showCustomization();
        saveGame();
    });

    continueButton.addEventListener("click", () => {
        const saved = getSavedGame();
        if (!saved) return;

        playerName = saved.playerName || "";
        selectedGender = saved.selectedGender || "male";
        x = Number.isFinite(saved.x) ? saved.x : 50;
        y = Number.isFinite(saved.y) ? saved.y : 78;
        currentDialogue = Number.isFinite(saved.currentDialogue) ? saved.currentDialogue : 0;
        gameStage = saved.gameStage || "intro";
        erCinematicStep = Number.isFinite(saved.erCinematicStep) ? saved.erCinematicStep : 0;
        erCinematicSeen = Boolean(saved.erCinematicSeen);

        genderButtons.forEach(button => {
            const selected = button.dataset.gender === selectedGender;
            button.classList.toggle("selected", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
        nameInput.value = playerName;
        updateCharacterPreview();

        if (gameStage === "hospital") {
            showHospital();
            interactionLocked = false;
            erDialogue.hidden = true;
            vitalsPanel.hidden = true;
        } else if (gameStage === "er_cinematic") {
            showHospital();
            resumeErCinematicFromSave();
        } else if (gameStage === "cinematic") {
            showCinematic();
        } else if (gameStage === "customization") {
            showCustomization();
        } else {
            showIntro();
        }
    });

    confirmCharacterButton.addEventListener("click", () => {
        currentDialogue = 0;
        gameStage = "cinematic";
        showCinematic();
        saveGame();
    });

    /* =================================
       INTRO CINEMATIC
    ================================= */
    function renderIntroDialogue() {
        if (currentDialogue >= dialogueLines.length) {
            startHospital();
            return;
        }
        cinematicText.textContent = dialogueLines[currentDialogue];
        if (currentDialogue === dialogueLines.length - 1) {
            cinematicCharacter.hidden = false;
            cinematicCharacter.textContent = "👩‍⚕️";
        } else {
            cinematicCharacter.hidden = true;
            cinematicCharacter.textContent = "";
        }
        nextCinematicButton.textContent = currentDialogue === dialogueLines.length - 1 ? "ورود به اورژانس" : "ادامه";
    }

    function nextIntroDialogue() {
        if (isPaused) return;
        currentDialogue++;
        saveGame();
        if (currentDialogue >= dialogueLines.length) startHospital();
        else renderIntroDialogue();
    }

    nextCinematicButton.addEventListener("click", nextIntroDialogue);
    cinematicScreen.addEventListener("click", event => {
        if (event.target === nextCinematicButton || event.target.closest(".pause-button")) return;
        nextIntroDialogue();
    });

    /* =================================
       ER CINEMATIC SEQUENCE
    ================================= */
    function startHospital() {
        showHospital();
        if (!erCinematicSeen) {
            beginErCinematic();
        } else {
            gameStage = "hospital";
            interactionLocked = false;
            saveGame();
        }
    }

    function beginErCinematic() {
        // موقعیت‌های شروع و پایان صحنه؛ مختصات درصدی اتاق هستند.
        x = 12; y = 78;                 // پزشک کنار ورودی
        nurse.style.left = "67%";
        nurse.style.top = "62%";
        doctor.style.left = `${x}%`;
        doctor.style.top = `${y}%`;
        doctor.textContent = getDoctorEmoji();
        nurse.textContent = "👩‍⚕️";
        erCinematicStep = 0;
        gameStage = "er_cinematic";
        interactionLocked = true;
        vitalsPanel.hidden = true;
        erDialogue.hidden = true;
        saveGame();
        alert("ER CINEMATIC STARTED");
        runErCinematic();
    }

    function resumeErCinematicFromSave() {
        interactionLocked = true;
        vitalsPanel.hidden = true;
        erDialogue.hidden = true;
        // موقعیت‌های صحنه از ابتدا تثبیت می‌شوند و از مرحله ذخیره‌شده ادامه می‌دهیم.
        if (erCinematicStep <= 0) {
            x = 12; y = 78;
            nurse.style.left = "67%"; nurse.style.top = "62%";
        } else if (erCinematicStep <= 5) {
            x = 38; y = 72;
            nurse.style.left = "43%"; nurse.style.top = "70%";
        } else {
            x = 59; y = 66;
            nurse.style.left = "43%"; nurse.style.top = "70%";
        }
        updateDoctorPosition();
        runErCinematic();
    }

    function setSpeaker(speaker) {
        if (speaker === "nurse") {
            erSpeakerAvatar.textContent = "👩‍⚕️";
            erSpeakerName.textContent = "خانم اناری";
        } else if (speaker === "doctor") {
            erSpeakerAvatar.textContent = getDoctorEmoji();
            erSpeakerName.textContent = `دکتر ${playerName}`;
        } else {
            erSpeakerAvatar.textContent = "🤒";
            erSpeakerName.textContent = "بیمار";
        }
    }

    function showErDialogue(index) {
        const step = erDialogueSteps[index];
        if (!step) return;
        setSpeaker(step.speaker);
        erDialogueText.textContent = step.text();
        erDialogue.hidden = false;
        vitalsPanel.hidden = !step.showVitals;
        nextErDialogueButton.textContent = index === erDialogueSteps.length - 1 ? "پایان صحنه" : "ادامه";
    }

    function runErCinematic() {
        if (isPaused || gameStage !== "er_cinematic") return;

        // مرحله صفر: پزشک وارد اتاق می‌شود و به نقطه ملاقات می‌رود.
        if (erCinematicStep === 0) {
            animateRoomCharacter(doctor, x, y, 38, 72, 1100, () => {
                x = 38; y = 72;
                erCinematicStep = 1;
                saveGame();
                runErCinematic();
            });
            return;
        }

        // مرحله یک: خانم اناری به سمت پزشک می‌آید.
        if (erCinematicStep === 1) {
            animateRoomCharacter(nurse, 67, 62, 44, 70, 900, () => {
                erCinematicStep = 2;
                saveGame();
                showErDialogue(0);
            });
            return;
        }

        // مرحله دو تا چهار: گفت‌وگوی پرستار و پزشک و نمایش علائم حیاتی.
        if (erCinematicStep >= 2 && erCinematicStep <= 4) {
            showErDialogue(erCinematicStep - 2);
            return;
        }

        // مرحله پنج: پزشک به سمت تخت بیمار می‌رود.
        if (erCinematicStep === 5) {
            erDialogue.hidden = true;
            vitalsPanel.hidden = true;
            animateRoomCharacter(doctor, x, y, 59, 66, 1100, () => {
                x = 59; y = 66;
                erCinematicStep = 6;
                saveGame();
                showErDialogue(3);
            });
            return;
        }

        // مرحله شش: دیالوگ پزشک کنار تخت؛ این شاخه برای ادامه بازی ذخیره‌شده هم لازم است.
        if (erCinematicStep === 6) {
            showErDialogue(3);
            return;
        }

        // مرحله هفت: دیالوگ بیمار پس از صحبت پزشک.
        if (erCinematicStep === 7) {
            showErDialogue(4);
            return;
        }

        if (erCinematicStep >= 8) finishErCinematic();
    }

    function animateRoomCharacter(element, fromX, fromY, toX, toY, duration, onComplete) {
        if (scriptedAnimation) cancelAnimationFrame(scriptedAnimation);
        const start = performance.now();
        const startX = fromX;
        const startY = fromY;
        const tick = now => {
            if (isPaused) {
                scriptedAnimation = null;
                pendingAfterPause = () => animateRoomCharacter(element, currentElementX(element), currentElementY(element), toX, toY, Math.max(250, duration * 0.5), onComplete);
                return;
            }
            const progress = Math.min(1, (now - start) / duration);
            const eased = progress * (2 - progress);
            const currentX = startX + (toX - startX) * eased;
            const currentY = startY + (toY - startY) * eased;
            element.style.left = `${currentX}%`;
            element.style.top = `${currentY}%`;
            if (element === doctor) { x = currentX; y = currentY; }
            if (progress < 1) {
                scriptedAnimation = requestAnimationFrame(tick);
            } else {
                scriptedAnimation = null;
                if (element === doctor) { x = toX; y = toY; }
                onComplete();
            }
        };
        scriptedAnimation = requestAnimationFrame(tick);
    }

    function currentElementX(element) { return parseFloat(element.style.left) || 0; }
    function currentElementY(element) { return parseFloat(element.style.top) || 0; }

    nextErDialogueButton.addEventListener("click", advanceErDialogue);
    erDialogue.addEventListener("click", event => {
        if (event.target === nextErDialogueButton) return;
        advanceErDialogue();
    });

    function advanceErDialogue() {
        if (isPaused || gameStage !== "er_cinematic") return;
        vitalsPanel.hidden = true;
        erDialogue.hidden = true;

        if (erCinematicStep === 2) {
            erCinematicStep = 3; // پزشک سؤال علائم حیاتی را می‌پرسد.
        } else if (erCinematicStep === 3) {
            erCinematicStep = 4; // پرستار اعداد را اعلام می‌کند.
        } else if (erCinematicStep === 4) {
            erCinematicStep = 5; // حرکت پزشک به سمت تخت
        } else if (erCinematicStep === 6) {
            erCinematicStep = 7; // پس از سؤال پزشک، نوبت بیمار
        } else if (erCinematicStep === 7) {
            erCinematicStep = 8;
        }
        saveGame();
        runErCinematic();
    }

    function finishErCinematic() {
        erDialogue.hidden = true;
        vitalsPanel.hidden = true;
        erCinematicSeen = true;
        gameStage = "hospital";
        interactionLocked = false;
        x = 59; y = 66;
        updateDoctorPosition();
        if (movementHint) movementHint.textContent = "برای حرکت، روی نقطه‌ای از اتاق لمس کن یا از کلیدهای جهت‌نما استفاده کن.";
        saveGame();
    }

    /* =================================
       DOCTOR MOVEMENT
    ================================= */
    function updateDoctorPosition() {
        doctor.style.left = `${x}%`;
        doctor.style.top = `${y}%`;
    }

    function checkCollision(nextX, nextY) {
        const roomWidth = hospitalRoom.clientWidth;
        const roomHeight = hospitalRoom.clientHeight;
        const doctorWidth = doctor.offsetWidth;
        const doctorHeight = doctor.offsetHeight;
        const doctorLeft = (nextX / 100) * roomWidth - doctorWidth / 2;
        const doctorTop = (nextY / 100) * roomHeight - doctorHeight / 2;
        const doctorRight = doctorLeft + doctorWidth;
        const doctorBottom = doctorTop + doctorHeight;

        for (const obstacle of obstacles) {
            const [left, top, right, bottom] = obstacle;
            const obstacleLeft = (left / 100) * roomWidth;
            const obstacleTop = (top / 100) * roomHeight;
            const obstacleRight = (right / 100) * roomWidth;
            const obstacleBottom = (bottom / 100) * roomHeight;
            const collision = doctorRight > obstacleLeft && doctorLeft < obstacleRight && doctorBottom > obstacleTop && doctorTop < obstacleBottom;
            if (collision) return true;
        }
        return false;
    }

    function moveDoctor(nextX, nextY) {
        if (isPaused || interactionLocked || hospitalScene.hidden) return false;
        nextX = Math.max(3, Math.min(97, nextX));
        nextY = Math.max(5, Math.min(95, nextY));
        if (checkCollision(nextX, nextY)) return false;
        x = nextX; y = nextY;
        updateDoctorPosition();
        saveGame();
        return true;
    }

    document.addEventListener("keydown", event => {
        if (isPaused) return;
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) event.preventDefault();
        if (!hospitalScene.hidden && !interactionLocked) {
            switch (event.key.toLowerCase()) {
                case "arrowup": case "w": moveDoctor(x, y - speed); break;
                case "arrowdown": case "s": moveDoctor(x, y + speed); break;
                case "arrowleft": case "a": moveDoctor(x - speed, y); break;
                case "arrowright": case "d": moveDoctor(x + speed, y); break;
            }
        } else if (!cinematicScreen.hidden && (event.key === " " || event.key === "Enter")) {
            nextIntroDialogue();
        } else if (!erDialogue.hidden && (event.key === " " || event.key === "Enter")) {
            advanceErDialogue();
        }
    });

    function getRoomPosition(event) {
        const rect = hospitalRoom.getBoundingClientRect();
        return { x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 };
    }

    function walkTo(targetX, targetY) {
        if (isPaused || hospitalScene.hidden || interactionLocked) return;
        if (walkAnimation) cancelAnimationFrame(walkAnimation);
        function step() {
            if (isPaused || interactionLocked) { walkAnimation = null; return; }
            const dx = targetX - x; const dy = targetY - y;
            const distance = Math.hypot(dx, dy);
            if (distance < 1) { walkAnimation = null; saveGame(); return; }
            const stepX = (dx / distance) * 0.8;
            const stepY = (dy / distance) * 0.8;
            const movedX = moveDoctor(x + stepX, y);
            const movedY = moveDoctor(x, y + stepY);
            if (!movedX && !movedY) { walkAnimation = null; return; }
            walkAnimation = requestAnimationFrame(step);
        }
        walkAnimation = requestAnimationFrame(step);
    }

    hospitalRoom.addEventListener("pointerdown", event => {
        if (isPaused || interactionLocked) return;
        const interactive = event.target.closest(".nurse, .patient, .monitor, .patient-file");
        if (interactive) return;
        const position = getRoomPosition(event);
        walkTo(position.x, position.y);
    });

    /* =================================
       INTERACTION PANEL (existing placeholders)
    ================================= */
    const interactionPanel = document.createElement("div");
    interactionPanel.className = "interaction-panel";
    interactionPanel.hidden = true;
    interactionPanel.innerHTML = `<h3 id="interaction-title"></h3><p id="interaction-description"></p><button type="button" id="close-interaction">بستن</button>`;
    hospitalScene.appendChild(interactionPanel);
    const interactionTitle = interactionPanel.querySelector("#interaction-title");
    const interactionDescription = interactionPanel.querySelector("#interaction-description");
    interactionPanel.querySelector("#close-interaction").addEventListener("click", () => { interactionPanel.hidden = true; });

    function isDoctorNear(element) {
        const doctorRect = doctor.getBoundingClientRect();
        const targetRect = element.getBoundingClientRect();
        const distance = Math.hypot(
            doctorRect.left + doctorRect.width / 2 - (targetRect.left + targetRect.width / 2),
            doctorRect.top + doctorRect.height / 2 - (targetRect.top + targetRect.height / 2)
        );
        return distance < 145;
    }

    function interactWith(element, title, description) {
        if (isPaused || interactionLocked) return;
        if (!isDoctorNear(element)) { alert("برای تعامل با این مورد، اول به آن نزدیک شو!"); return; }
        interactionTitle.textContent = title;
        interactionDescription.textContent = description;
        interactionPanel.hidden = false;
    }

    nurse.addEventListener("click", () => interactWith(nurse, "خانم اناری", "پرستار بخش آماده است تا اطلاعات بیمار را در اختیارت قرار دهد."));
    patient.addEventListener("click", () => interactWith(patient, "بیمار", "بیمار در وضعیت نامناسبی قرار دارد. برای بررسی وضعیت او باید ارزیابی بالینی انجام بدهی."));
    monitor.addEventListener("click", () => interactWith(monitor, "مانیتور بیمار", "BP: 95/60 mmHg | HR: 112 bpm | RR: 27/min | SpO₂: 98% | T: 36.8°C"));
    patientFile.addEventListener("click", () => interactWith(patientFile, "پرونده بیمار", "پرونده بیمار روی میز پرستار قرار دارد."));

    /* =================================
       PAUSE / RESUME
    ================================= */
    function pauseGame() {
        if (isPaused) return;
        isPaused = true;
        if (walkAnimation) { cancelAnimationFrame(walkAnimation); walkAnimation = null; }
        if (scriptedAnimation) { cancelAnimationFrame(scriptedAnimation); scriptedAnimation = null; }
        saveGame();
        pauseOverlay.hidden = false;
    }

    function resumeGame() {
        isPaused = false;
        pauseOverlay.hidden = true;
        if (pendingAfterPause) {
            const resumeAnimation = pendingAfterPause;
            pendingAfterPause = null;
            resumeAnimation();
        } else if (gameStage === "er_cinematic") {
            runErCinematic();
        }
    }

    hospitalPauseButton.addEventListener("click", pauseGame);
    cinematicPauseButton.addEventListener("click", pauseGame);
    resumeButton.addEventListener("click", resumeGame);

    exitButton.addEventListener("click", () => {
        saveGame();
        isPaused = false;
        pauseOverlay.hidden = true;
        showIntro();
        updateContinueButton();
    });

    /* =================================
       AUTO SAVE / INITIALIZATION
    ================================= */
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") saveGame();
    });
    window.addEventListener("beforeunload", saveGame);
    updateContinueButton();
    showIntro();
})();