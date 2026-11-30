const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originTextElement = document.querySelector("#origin-text p");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const leaderboard = document.querySelector("#highscores");
const errorCount = document.querySelector("#errors");
const wpmDisplay = document.querySelector("#wpm");
const paragraphs = [
    "The quick brown fox jumps over the lazy dog while a gentle breeze moves through the trees. Birds circle overhead and the afternoon sun casts long shadows across the grass.",

    "Learning to type quickly takes patience and consistent practice. Many people begin by focusing on accuracy before increasing speed, which often leads to better results in the long run.",

    "Technology continues to influence everyday life in countless ways. From smartphones and laptops to smart appliances and vehicles, software now plays a major role in modern routines.",

    "A small fishing boat drifted slowly across the calm water as clouds gathered near the horizon. The quiet sound of waves against the hull created a peaceful atmosphere.",

    "Database design requires careful planning to ensure that information is stored efficiently and accurately. A well-structured database helps reduce redundancy while maintaining data integrity."
];

// timer vars
let startTime;
let timerID;

// universal elapsed time
let currentElapsed = 0; 

// selected paragraph
let originText ="";

//error count
let ecount = 0;
let echeck = false;

// game complete
let completed = false;

//start timer
function startTimer() {
    console.log("Timer started");

    startTime = performance.now();
    timerID = setInterval(() => {
        currentElapsed = performance.now() - startTime;

        //formatting
        theTimer.textContent = formatTime(currentElapsed);

        //wpm displau update
        const currentWPM = calculateWPM(testArea.value.length, currentElapsed);
        wpmDisplay.textContent = currentWPM;
    }, 10);
}

// function to format the time mm:ss.ms
function formatTime(elapsed) {
    const minutes = Math.floor(elapsed / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    const milliseconds = Math.floor((elapsed %1000) / 10);

    //formatting
    return(
        `${String(minutes).padStart(2, '0')}:` +
        `${String(seconds).padStart(2, '0')}.` +
        `${String(milliseconds).padStart(2, '0')}`
    );
}

//end timer
function stopTimer() {
    clearInterval(timerID);
    timerID = null;

    console.warn("Timer Stopped");
}

// star over button function
function userStartOver() {
    console.warn("restarting variables")
    //cleaning
    clearInterval(timerID);

    timerID = undefined;
    startTime = null;
    testArea.value = null;
    completed = false;
    echeck= false;
    ecount= 0;
    currentElapsed = 0;
    errorCount.textContent = 0;
    wpmDisplay.textContent = 0;
    theTimer.textContent = "00:00.00";
    
    testArea.classList.remove("complete");
    testArea.classList.remove("correct");
    testArea.classList.remove("incorrect");

    //setting
    loadNewParagraph();

    console.log("reset");
}

//button click listener
resetButton.addEventListener("click", userStartOver);

// text box listener
testArea.addEventListener("input", () => {
    if(completed == false) {
        const userInput = testArea.value;
        // if no running timer start one
        if (!timerID) {
            startTimer();
        }

        // if text match end game
        if (userInput == originText){
            stopTimer();
            const finalWPM = calculateWPM(originText.length, currentElapsed);

            completed = true;
            wpmDisplay.textContent = finalWPM;
            saveScore(currentElapsed);
            console.log("Matched! Round over");
            testArea.classList.add("complete");
        }

        // round in progress
        else {
            //if not matching
            if (! originText.startsWith(userInput)) {
                console.log("break detected");
                if (echeck == false) {
                    errorCount.textContent= ++ecount;
                }

                echeck = true;
                testArea.classList.remove("correct");
                testArea.classList.add("incorrect");
            }
            
            // if no mistakes so far
            else if (originText.startsWith(userInput)) {
                echeck = false;
                testArea.classList.add("correct");
                testArea.classList.remove("incorrect");
            }

            // sends round info to console
            console.group("Current Round");
            console.log(`User text: ${userInput}`);
            console.log(`String: ${originText}`);
            console.groupEnd();
        }
    }
});

//  takes a time and saves to JSON
function saveScore(score) {
    console.log("Saving score: ", formatTime(score));

    let scores = JSON.parse(localStorage.getItem("scores")) || [];
    
    scores.push(score);
    scores.sort((a,b) => a-b);
    scores = scores.slice(0,3);

    localStorage.setItem("scores", JSON.stringify(scores));

    displayScores();
}

// takes score from JSON formats it and shows on leaderboard
function displayScores() {
    let scores = JSON.parse(localStorage.getItem("scores")) || [];
    leaderboard.innerHTML = "";

    for (let i = 0; i < 3; i++) {
        const li = document.createElement("li");

        if (i < scores.length) {
            li.textContent = formatTime(scores[i]);
        } else {
            li.textContent = "---";
        }

        leaderboard.appendChild(li);
    }
}

// selects a random paragraph from the list
function selectRandomParagraph() {
    const index = Math.floor(Math.random() * paragraphs.length);

    console.log("selected position",index);
    return paragraphs[index];
}

// loads selected paragraph into the orgin box
function loadNewParagraph() {
    console.warn("Loading new paragraph.")
    originText = selectRandomParagraph();
    originTextElement.textContent = originText;
}

// button function to clear scores
document.getElementById("clearScores").addEventListener("click", () => {
    localStorage.removeItem("scores");
    displayScores();
});

// calculate wpm
function calculateWPM(characters, elapsedMs) {
    const minutes = elapsedMs / 60000;

    if (minutes === 0) {
        return 0;
    }

    return Math.round((characters / 5) / minutes);
}


// init
displayScores();
loadNewParagraph();

