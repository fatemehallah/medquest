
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
    const hospitalRoom = document.querySelector(".hospital-room");
    const doctor = document.querySelector(".doctor");
    const welcomePlayer = document.getElementById("welcome-player");
    const hospitalPauseButton = document.getElementById("hospital-pause");

    const pauseOverlay = document.getElementById("pause-overlay");
    const resumeButton = document.getElementById("resume-game");
    const exitButton = document.getElementById("exit-game");

    /* =================================
       GAME DATA
    ================================= */

    const SAVE_KEY = "medquest_dka_save_v1";

    const dialogueLines = [
        "فردا اولین شیفت طرحته... بالاخره زمانش رسید...",
        "سال‌ها درس خوندی تا به اینجا برسی.",
        "امیدوارم فردا روز آرومی باشه!",
        "صبح روز بعد... بیمارستان طرح‌آباد",
        "دکتر! سریع بیاین! یک بیمار بدحال داریم!"
    ];

    let playerName = "";
    let selectedGender = "male";

    let x = 50;
    let y = 78;

    let currentDialogue = 0;
    let gameStage = "intro";

    let isPaused = false;
    let walkAnimation = null;

    const speed = 3;
    const doctorSize = 45;

    /* =================================
       COLLISION OBSTACLES
    ================================= */

    const obstacles = [
        [3, 5, 18, 48],
        [19, 26, 30, 52],
        [41, 34, 56, 62],
        [55, 25, 65, 50],
        [67, 27, 98, 54],
        [79, 47, 90, 63],
        [69, 68, 98, 96],
        [3, 65, 16, 96]
    ];

    /* =================================
       SAVE SYSTEM
    ================================= */

    function saveGame() {
        const data = {
            playerName,
            selectedGender,
            x,
            y,
            currentDialogue,
            gameStage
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
            const saved = localStorage.getItem(SAVE_KEY);

            if (!saved) return null;

            return JSON.parse(saved);
        } catch (error) {
            console.error("بازی ذخیره‌شده قابل خواندن نیست:", error);
            return null;
        }
    }

    function updateContinueButton() {
        if (!continueButton) return;

        const saved = getSavedGame();

        continueButton.hidden = !saved;
    }

    function clearSavedGame() {
        localStorage.removeItem(SAVE_KEY);
        updateContinueButton();
    }

    /* =================================
       CHARACTER SELECTION
    ================================= */

    function updateCharacterPreview() {
        characterPreview.textContent =
            selectedGender === "female" ? "👩‍⚕️" : "👨‍⚕️";
    }

    genderButtons.forEach(button => {
        button.addEventListener("click", () => {
            selectedGender = button.dataset.gender;

            genderButtons.forEach(item => {
                const isSelected = item === button;

                item.classList.toggle("selected", isSelected);
                item.setAttribute("aria-pressed", String(isSelected));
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

        renderDialogue();
    }

    function showHospital() {
        storyScreen.hidden = true;
        hospitalScene.hidden = false;

        doctor.textContent =
            selectedGender === "female" ? "👩‍⚕️" : "👨‍⚕️";

        welcomePlayer.textContent = playerName
            ? `دکتر ${playerName}`
            : "پزشک اورژانس";

        updateDoctorPosition();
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
        x = 50;
        y = 78;
        currentDialogue = 0;
        gameStage = "customization";

        genderButtons.forEach(button => {
            const isSelected = button.dataset.gender === "male";

            button.classList.toggle("selected", isSelected);
            button.setAttribute("aria-pressed", String(isSelected));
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

        currentDialogue = Number.isFinite(saved.currentDialogue)
            ? saved.currentDialogue
            : 0;

        gameStage = saved.gameStage || "intro";

        genderButtons.forEach(button => {
            const isSelected = button.dataset.gender === selectedGender;

            button.classList.toggle("selected", isSelected);
            button.setAttribute("aria-pressed", String(isSelected));
        });

        nameInput.value = playerName;

        updateCharacterPreview();

        if (gameStage === "hospital") {
            showHospital();
        } else if (gameStage === "cinematic") {
            showCinematic();
        } else if (gameStage === "customization") {
            showCustomization();
        } else {
            showIntro();
        }
    });

    /* =================================
       CHARACTER CONFIRMATION
    ================================= */

    confirmCharacterButton.addEventListener("click", () => {
        currentDialogue = 0;
        gameStage = "cinematic";

        showCinematic();
        saveGame();
    });

    /* =================================
       CINEMATIC DIALOGUE
    ================================= */

    function renderDialogue() {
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

        nextCinematicButton.textContent =
            currentDialogue === dialogueLines.length - 1
                ? "ورود به اورژانس"
                : "ادامه";
    }

    function nextDialogue() {
        if (isPaused) return;

        currentDialogue++;
        saveGame();

        if (currentDialogue >= dialogueLines.length) {
            startHospital();
            return;
        }

        renderDialogue();
    }

    nextCinematicButton.addEventListener("click", nextDialogue);

    cinematicScreen.addEventListener("click", event => {
        if (
            event.target === nextCinematicButton ||
            event.target.closest(".pause-button")
        ) {
            return;
        }

        nextDialogue();
    });

    function startHospital() {
        gameStage = "hospital";

        showHospital();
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

            const collision =
                doctorRight > obstacleLeft &&
                doctorLeft < obstacleRight &&
                doctorBottom > obstacleTop &&
                doctorTop < obstacleBottom;

            if (collision) return true;
        }

        return false;
    }

    function moveDoctor(nextX, nextY) {
        if (isPaused || !hospitalRoom) return false;

        nextX = Math.max(3, Math.min(97, nextX));
        nextY = Math.max(5, Math.min(95, nextY));

        if (checkCollision(nextX, nextY)) {
            return false;
        }

        x = nextX;
        y = nextY;

        updateDoctorPosition();
        saveGame();

        return true;
    }

    /* =================================
       KEYBOARD CONTROLS
    ================================= */

    document.addEventListener("keydown", event => {
        if (isPaused) return;

        if (
            ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]
                .includes(event.key)
        ) {
            event.preventDefault();
        }

        if (!hospitalScene.hidden) {
            switch (event.key.toLowerCase()) {
                case "arrowup":
                case "w":
                    moveDoctor(x, y - speed);
                    break;

                case "arrowdown":
                case "s":
                    moveDoctor(x, y + speed);
                    break;

                case "arrowleft":
                case "a":
                    moveDoctor(x - speed, y);
                    break;

                case "arrowright":
                case "d":
                    moveDoctor(x + speed, y);
                    break;
            }
        } else if (
            !cinematicScreen.hidden &&
            (event.key === " " || event.key === "Enter")
        ) {
            nextDialogue();
        }
    });

    /* =================================
       TOUCH / POINTER MOVEMENT
    ================================= */

    function getRoomPosition(event) {
        const rect = hospitalRoom.getBoundingClientRect();

        return {
            x: ((event.clientX - rect.left) / rect.width) * 100,
            y: ((event.clientY - rect.top) / rect.height) * 100
        };
    }

    function walkTo(targetX, targetY) {
        if (isPaused || hospitalScene.hidden) return;

        if (walkAnimation) {
            cancelAnimationFrame(walkAnimation);
            walkAnimation = null;
        }

        function step() {
            if (isPaused) {
                walkAnimation = null;
                return;
            }

            const dx = targetX - x;
            const dy = targetY - y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 1) {
                walkAnimation = null;
                saveGame();
                return;
            }

            const stepX = (dx / distance) * 0.8;
            const stepY = (dy / distance) * 0.8;

            const movedX = moveDoctor(x + stepX, y);
            const movedY = moveDoctor(x, y + stepY);

            if (!movedX && !movedY) {
                walkAnimation = null;
                return;
            }

            walkAnimation = requestAnimationFrame(step);
        }

        walkAnimation = requestAnimationFrame(step);
    }

    hospitalRoom.addEventListener("pointerdown", event => {
        if (isPaused) return;

        const interactive = event.target.closest(
            ".nurse, .patient, .monitor, .patient-file"
        );

        if (interactive) return;

        const position = getRoomPosition(event);

        walkTo(position.x, position.y);
    });

    /* =================================
       INTERACTION PANEL
    ================================= */

    const interactionPanel = document.createElement("div");

    interactionPanel.className = "interaction-panel";
    interactionPanel.hidden = true;

    interactionPanel.innerHTML = `
        <h3 id="interaction-title"></h3>
        <p id="interaction-description"></p>
        <button type="button" id="close-interaction">بستن</button>
    `;

    hospitalScene.appendChild(interactionPanel);

    const interactionTitle =
        interactionPanel.querySelector("#interaction-title");

    const interactionDescription =
        interactionPanel.querySelector("#interaction-description");

    const closeInteractionButton =
        interactionPanel.querySelector("#close-interaction");

    closeInteractionButton.addEventListener("click", () => {
        interactionPanel.hidden = true;
    });

    function isDoctorNear(element) {
        const doctorRect = doctor.getBoundingClientRect();
        const targetRect = element.getBoundingClientRect();

        const doctorCenterX = doctorRect.left + doctorRect.width / 2;
        const doctorCenterY = doctorRect.top + doctorRect.height / 2;

        const targetCenterX = targetRect.left + targetRect.width / 2;
        const targetCenterY = targetRect.top + targetRect.height / 2;

        const distance = Math.hypot(
            doctorCenterX - targetCenterX,
            doctorCenterY - targetCenterY
        );

        return distance < 145;
    }

    function interactWith(element, title, description) {
        if (isPaused) return;

        if (!isDoctorNear(element)) {
            alert("برای تعامل با این مورد، اول به آن نزدیک شو!");
            return;
        }

        interactionTitle.textContent = title;
        interactionDescription.textContent = description;

        interactionPanel.hidden = false;
    }

    const nurse = document.querySelector(".nurse");
    const patient = document.querySelector(".patient");
    const monitor = document.querySelector(".monitor");
    const patientFile = document.querySelector(".patient-file");

    nurse.addEventListener("click", () => {
        interactWith(
            nurse,
            "خانم اناری",
            "پرستار بخش آماده است تا اطلاعات بیمار را در اختیارت قرار دهد."
        );
    });

    patient.addEventListener("click", () => {
        interactWith(
            patient,
            "بیمار",
            "بیمار در وضعیت نامناسبی قرار دارد. برای بررسی وضعیت او باید ارزیابی بالینی انجام بدهی."
        );
    });

    monitor.addEventListener("click", () => {
        interactWith(
            monitor,
            "مانیتور بیمار",
            "ضربان قلب و اشباع اکسیژن بیمار روی مانیتور نمایش داده می‌شود."
        );
    });

    patientFile.addEventListener("click", () => {
        interactWith(
            patientFile,
            "پرونده بیمار",
            "پرونده بیمار روی میز پرستار قرار دارد."
        );
    });

    /* =================================
       PAUSE / RESUME
    ================================= */

    function pauseGame() {
        if (isPaused) return;

        isPaused = true;

        if (walkAnimation) {
            cancelAnimationFrame(walkAnimation);
            walkAnimation = null;
        }

        saveGame();
        pauseOverlay.hidden = false;
    }

    function resumeGame() {
        isPaused = false;
        pauseOverlay.hidden = true;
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
       AUTO SAVE
    ================================= */

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
            saveGame();
        }
    });

    window.addEventListener("beforeunload", saveGame);

    /* =================================
       INITIALIZATION
    ================================= */

    updateContinueButton();
    showIntro();

})();
