// =================================
// MEDQUEST - PLAYER MOVEMENT
// =================================

const doctor = document.querySelector(".doctor");
const room = document.querySelector(".hospital-room");

// Initial position
let x = 50;
let y = 78;

const speed = 3;
const doctorSize = 45;

// Obstacles: left, top, right, bottom (percent)

const obstacles = [
    [3, 5, 18, 48],     // Medicine cabinet
    [19, 26, 30, 52],   // Small cart
    [41, 34, 56, 62],   // Patient bed
    [55, 25, 65, 50],   // Monitor cabinet
    [67, 27, 98, 54],   // Medical counter
    [79, 47, 90, 63],   // Stool
    [69, 68, 98, 96],   // Doctor's desk
    [3, 65, 16, 96]     // Entrance door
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


// Keyboard movement

document.addEventListener("keydown", function(event) {

    if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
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

    nextX = Math.max(0, Math.min(94, nextX));
    nextY = Math.max(0, Math.min(88, nextY));

    if (!checkCollision(nextX, nextY)) {

        x = nextX;
        y = nextY;

        doctor.style.left = x + "%";
        doctor.style.top = y + "%";
    }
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


// Live character preview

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

    // Transfer selected character to the game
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


// Click on the button

nextCinematicButton.addEventListener("click", nextDialogue);


// Click anywhere on the dialogue box

cinematicScreen.addEventListener("click", function(event) {

    if (event.target === nextCinematicButton) return;

    nextDialogue();

});


// Press Space to continue

document.addEventListener("keydown", function(event) {

    if (event.code === "Space" && !cinematicScreen.hidden) {

        event.preventDefault();
        nextDialogue();

    }

});