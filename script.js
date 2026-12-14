
// =================================
// MEDQUEST - PLAYER MOVEMENT
// =================================

const doctor = document.querySelector(".doctor");
const room = document.querySelector(".hospital-room");

let x = 50;
let y = 78;

const speed = 3;
const doctorSize = 45;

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

doctor.style.position = "absolute";
doctor.style.left = x + "%";
doctor.style.top = y + "%";
doctor.style.zIndex = "10";


function checkCollision(nextX, nextY) {

    const roomWidth = room.clientWidth;
    const roomHeight = room.clientHeight;

    const player = {
        left: nextX / 100 * roomWidth,
        top: nextY / 100 * roomHeight,
        right: nextX / 100 * roomWidth + doctorSize,
        bottom: nextY / 100 * roomHeight + doctorSize
    };

    for (const obstacle of obstacles) {

        const [left, top, right, bottom] = obstacle;

        const wall = {
            left: left / 100 * roomWidth,
            top: top / 100 * roomHeight,
            right: right / 100 * roomWidth,
            bottom: bottom / 100 * roomHeight
        };

        if (
            player.left < wall.right &&
            player.right > wall.left &&
            player.top < wall.bottom &&
            player.bottom > wall.top
        ) {
            return true;
        }
    }

    return false;
}


function moveDoctor(nextX, nextY) {

    if (interactionPanel && !interactionPanel.hidden) return;

    nextX = Math.max(0, Math.min(94, nextX));
    nextY = Math.max(0, Math.min(88, nextY));

    if (!checkCollision(nextX, nextY)) {

        x = nextX;
        y = nextY;

        doctor.style.left = x + "%";
        doctor.style.top = y + "%";
    }
}


// =================================
// KEYBOARD MOVEMENT
// =================================

document.addEventListener("keydown", function(event) {

    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA" ||
        event.target.tagName === "SELECT"
    ) {
        return;
    }

    let nextX = x;
    let nextY = y;

    switch (event.key.toLowerCase()) {

        case "arrowup":
        case "w":
            nextY -= speed / 10;
            break;

        case "arrowdown":
        case "s":
            nextY += speed / 10;
            break;

        case "arrowleft":
        case "a":
            nextX -= speed / 10;
            break;

        case "arrowright":
        case "d":
            nextX += speed / 10;
            break;

        default:
            return;
    }

    event.preventDefault();

    moveDoctor(nextX, nextY);
});


// =================================
// CHARACTER CUSTOMIZATION
// =================================

const startButton = document.getElementById("start-story");
const storyIntro = document.querySelector(".story-intro");
const customizationScreen = document.getElementById("customization-screen");
const playerNameInput = document.getElementById("player-name");

startButton.addEventListener("click", function() {

    const playerName = playerNameInput.value.trim();

    if (playerName === "") {
        alert("اول اسمت رو وارد کن دکتر جان!");
        return;
    }

    storyIntro.hidden = true;
    customizationScreen.hidden = false;
});


// =================================
// CHARACTER PREVIEW
// =================================

const hairStyle = document.getElementById("hair-style");
const outfitStyle = document.getElementById("outfit-style");

const characterPreview = document.getElementById("character-preview");
const outfitPreview = document.getElementById("outfit-preview");

function updateCharacterPreview() {

    if (hairStyle.value === "short") {
        characterPreview.textContent = "👨‍⚕️";
    }
    else if (hairStyle.value === "long") {
        characterPreview.textContent = "👩‍⚕️";
    }
    else if (hairStyle.value === "scarf") {
        characterPreview.textContent = "🧕🏻";
    }

    if (outfitStyle.value === "scrubs") {
        outfitPreview.textContent = "لباس پزشکی";
    }
    else if (outfitStyle.value === "coat") {
        outfitPreview.textContent = "روپوش سفید";
    }
}

hairStyle.addEventListener("change", updateCharacterPreview);
outfitStyle.addEventListener("change", updateCharacterPreview);

updateCharacterPreview();


// =================================
// START CINEMATIC
// =================================

const confirmCharacterButton = document.getElementById("confirm-character");
const cinematicScreen = document.getElementById("cinematic-screen");

confirmCharacterButton.addEventListener("click", function() {

    doctor.textContent = characterPreview.textContent;

    customizationScreen.hidden = true;
    cinematicScreen.hidden = false;
});


// =================================
// CINEMATIC DIALOGUE SYSTEM
// =================================

const nextCinematicButton = document.getElementById("next-cinematic");
const cinematicDialogueText = document.getElementById("cinematic-dialogue-text");
const cinematicCharacter = document.getElementById("cinematic-character");

const cinematicDialogues = [
    "فردا اولین شیفت طرحته... بالاخره زمانش رسید...",
    "سال‌ها درس خوندی تا به اینجا برسی.",
    "امیدوارم فردا روز آرومی باشه!",
    "صبح روز بعد... بیمارستان طرح‌آباد",
    "دکتر! سریع بیاین! یک بیمار بدحال داریم!"
];

let currentCinematicDialogue = 0;

function nextDialogue() {

    currentCinematicDialogue++;

    if (currentCinematicDialogue < cinematicDialogues.length) {

        cinematicDialogueText.textContent =
            cinematicDialogues[currentCinematicDialogue];

        if (currentCinematicDialogue === 4) {
            cinematicCharacter.textContent = "👩‍⚕️";
            cinematicCharacter.hidden = false;
        }
        else {
            cinematicCharacter.hidden = true;
        }

    } else {

        cinematicScreen.hidden = true;
        document.getElementById("hospital-scene").hidden = false;
    }
}

nextCinematicButton.addEventListener("click", nextDialogue);

cinematicScreen.addEventListener("click", function(event) {

    if (event.target === nextCinematicButton) return;

    nextDialogue();
});

document.addEventListener("keydown", function(event) {

    if (event.code === "Space" && !cinematicScreen.hidden) {

        event.preventDefault();
        nextDialogue();
    }
});


// =================================
// INTERACTION SYSTEM
// =================================

// Create interaction window

const hospitalScene = document.getElementById("hospital-scene");

const interactionPanel = document.createElement("div");

interactionPanel.id = "interaction-panel";
interactionPanel.hidden = true;

interactionPanel.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: min(90%, 420px);
    padding: 25px;
    background: #F7F1E7;
    color: #294D48;
    border: 4px solid #477C78;
    border-radius: 12px;
    z-index: 1000;
    text-align: center;
    box-shadow: 0 8px 25px rgba(0,0,0,0.3);
    font-family: Tahoma, sans-serif;
`;

hospitalScene.appendChild(interactionPanel);


// Interaction data

const interactionData = {

    nurse: {
        icon: "👩‍⚕️",
        title: "خانم اناری",
        description: "بخش تعامل با پرستار آماده اتصال به گفت‌وگوی بازی است."
    },

    patient: {
        icon: "🤒",
        title: "بیمار",
        description: "بخش معاینه بیمار در مرحله بعد تکمیل خواهد شد."
    },

    monitor: {
        icon: "🖥️",
        title: "مانیتور بیمار",
        description: `
            <p>ضربان قلب: 112 bpm</p>
            <p>اشباع اکسیژن: 94%</p>
        `
    },

    file: {
        icon: "📋",
        title: "پرونده بیمار",
        description: "بخش نمایش اطلاعات پرونده در مرحله بعد تکمیل خواهد شد."
    }
};


// Show interaction panel

function openInteraction(data) {

    interactionPanel.innerHTML = `
        <div style="font-size:45px; margin-bottom:12px;">
            ${data.icon}
        </div>

        <h2 style="margin-bottom:15px;">
            ${data.title}
        </h2>

        <div style="line-height:2; margin-bottom:20px;">
            ${data.description}
        </div>

        <button id="close-interaction"
            style="
                background:#477C78;
                color:white;
                border:none;
                padding:12px 25px;
                border-radius:8px;
                font-size:16px;
                cursor:pointer;
            ">
            بستن
        </button>
    `;

    interactionPanel.hidden = false;

    document.getElementById("close-interaction")
        .addEventListener("click", closeInteraction);
}


function closeInteraction() {
    interactionPanel.hidden = true;
}


// =================================
// CHECK DISTANCE
// =================================

function isDoctorNear(target) {

    const doctorRect = doctor.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    const doctorCenterX =
        doctorRect.left + doctorRect.width / 2;

    const doctorCenterY =
        doctorRect.top + doctorRect.height / 2;

    const targetCenterX =
        targetRect.left + targetRect.width / 2;

    const targetCenterY =
        targetRect.top + targetRect.height / 2;

    const distance = Math.hypot(
        doctorCenterX - targetCenterX,
        doctorCenterY - targetCenterY
    );

    return distance < 125;
}


// =================================
// INTERACTABLE OBJECTS
// =================================

const interactables = [

    {
        selector: ".nurse",
        data: interactionData.nurse
    },

    {
        selector: ".patient",
        data: interactionData.patient
    },

    {
        selector: ".monitor",
        data: interactionData.monitor
    },

    {
        selector: ".patient-file",
        data: interactionData.file
    }

];


interactables.forEach(function(item) {

    const element = document.querySelector(item.selector);

    if (!element) return;

    element.style.cursor = "pointer";
    element.style.touchAction = "manipulation";

    element.addEventListener("click", function(event) {

        event.stopPropagation();

        if (!isDoctorNear(element)) {

            alert("برای تعامل، ابتدا به این قسمت نزدیک شو!");

            return;
        }

        openInteraction(item.data);
    });

});


// =================================
// END OF MEDQUEST SCRIPT
// =================================
