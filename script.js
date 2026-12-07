let spoonMax = 10;
let spoonTotal = spoonMax;
let spoonHistory = [];

const spoonCount = document.getElementById('spoon-count');

let recoveryLock = false;
let timerLock = 0;

//display spoonTotal in Total Spoons section | Copilot assisted "Debug" to logic with spoonTotal and spoonMax in order to get the total to reflect the maximum on page load.   
function updateSpoonCount() {
    spoonCount.textContent = spoonTotal;

    if (spoonTotal === 0 && !recoveryLock) {
        recoveryLock = true;
        timerLock = 0;
    }
// Copilot changed query for button to disabled.
    document.querySelectorAll('#subtract-spoons .activity-amount').forEach(button => {button.disabled = Number(button.dataset.amount) > spoonTotal;});

    document.querySelectorAll('#add-spoons .activity-amount').forEach(button => {button.disabled = recoveryLock || spoonTotal >= spoonMax;});

    document.getElementById('spoon-zero-message').textContent = recoveryLock? `Out of Spoons! Rest until you get some spoons back.`: '';

    displaySpoonImages();
}


// Function to display spoon images | Generated with assistance from Copilot in order to sync with spoonTotal.
function displaySpoonImages() {
    const container = document.getElementById('spoon-images');
    container.replaceChildren();
    container.setAttribute('aria-label', `${spoonTotal} spoons available`);

    for (let i = 0; i < spoonTotal; i++) {
        const image = document.createElement('img');
        image.src = 'images/spoon.png';
        image.alt = '';
        image.setAttribute('aria-hidden', 'true');
        container.appendChild(image);
    }
}

// Section for Sound Effects  
const spoonSounds = {
    add: new Audio('sounds/success.mp3'),
    subtract: new Audio('sounds/error.mp3')
};

//Function to play the sounds | Integrated using Copilot to sync with spoons being added or taken away.
function playSpoonSound(action) {
    const sound = spoonSounds[action];
    sound.currentTime = 0;
    sound.play().catch(error => {
        console.warn('Could not play spoon sound:', error);
    });
}

//Timer; new spoon every 30 seconds, starts when page loads and resets at 12:00 minutes
let seconds = 0;
const timerMax = 720;

function spoonTimer() {
    seconds++;

    document.getElementById('spoon-timer').textContent = formatTime(seconds);

    if (seconds % 30 === 0 && spoonTotal < spoonMax) {
        spoonTotal++;

        if (recoveryLock) {
            timerLock++;

            if (timerLock >= 1) {
                recoveryLock = false;
            }
        }

        updateSpoonCount();
        playSpoonSound('add');
    }

    if (seconds >= timerMax) {
        seconds = 0;
    }
}

function formatTime(seconds) {
    let minutes = Math.floor(seconds / 60);
    let secondsRem = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secondsRem.toString().padStart(2, '0')}`;
}

setInterval(spoonTimer, 1000);

// JSON data for activities and their spoon amounts
let spoonsData = {
    "spoons": [
        {
            "activity": "Wake Up",
            "type": "subtract",
            "amount": 1
        },
        {
            "activity": "Make Breakfast",
            "type": "subtract",
            "amount": 3
        },
        {
            "activity": "Walk the Dog",
            "type": "subtract",
            "amount": 2
        },
        {
            "activity": "Take the Bus",
            "type": "subtract",
            "amount": 1
        },
        {
            "activity": "Go to Class",
            "type": "subtract",
            "amount": 2
        },
        {
            "activity": "Go to the Library",
            "type": "subtract",
            "amount": 2
        },
        {
            "activity": "Go to the Gym",
            "type": "subtract",
            "amount": 3
        },
        {
            "activity": "Go to Work",
            "type": "subtract",
            "amount": 3
        },
        {
            "activity": "Bus Home",
            "type": "subtract",
            "amount": 2
        },
        {
            "activity": "Cook Dinner",
            "type": "subtract",
            "amount": 3
        },
        {
            "activity": "Do Tomorrow's Homework",
            "type": "subtract",
            "amount": 2
        },
        {
            "activity": "Do Laundry",
            "type": "subtract",
            "amount": 2
        },
        {
            "activity": "Clean Around the House",
            "type": "subtract",
            "amount": 3
        },
        {
            "activity": "Drink an Energy Drink",
            "type": "add",
            "amount": 2
        },
        {
            "activity": "Take a Nap",
            "type": "add",
            "amount": 3
        },
        {
            "activity": "Watch a Movie",
            "type": "add",
            "amount": 2
        },
        {
            "activity": "Eat a Good Meal",
            "type": "add",
            "amount": 3
        },
        {
            "activity": "Spend Time with Friends",
            "type": "add",
            "amount": 3
        },
        {
            "activity": "Play with a Pet",
            "type": "add",
            "amount": 2
        },
        {
            "activity": "Play Video Games",
            "type": "add",
            "amount": 2
        }

    ]
}


// Function to display JSON data in the Activity Section
function displaySpoonData() {
    const subtractList = document.getElementById('subtract-list');
    const addList = document.getElementById('add-list');

    subtractList.replaceChildren();
    addList.replaceChildren();

    // adds buttons for each activity in the JSON data | Button functionality assistance from Copilot in order to move original button functions to react to JSON data
    spoonsData.spoons.forEach(activity => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        const isSubtract = activity.type === 'subtract';

        button.type = 'button';
        button.classList.add('button', 'activity-amount');
        button.textContent = activity.amount;
        button.dataset.amount = activity.amount;
        button.dataset.activity = activity.activity;

        button.addEventListener('click', () => {
            const previousTotal = spoonTotal;

            spoonTotal += isSubtract ? -activity.amount : activity.amount;
            spoonTotal = Math.max(0, Math.min(spoonMax, spoonTotal));

            if (spoonTotal > previousTotal) {
                playSpoonSound('add');
            } else if (spoonTotal < previousTotal) {
                playSpoonSound('subtract');
            }

            updateSpoonCount();

            spoonHistory.push({
                activity: activity.activity,
                type: activity.type,
                amount: activity.amount,
                total: spoonTotal
            });
            updateSpoonCount();
            displaySpoonHistory();
        });

        item.append(document.createTextNode(`${activity.activity} `), button);
        (isSubtract ? subtractList : addList).appendChild(item);
    });
}

updateSpoonCount();
displaySpoonData();

//Event Listener to add New Activity
const activityForm = document.getElementById('activity-form');

activityForm.addEventListener('submit', event => {
    event.preventDefault();

    const activityName = document.getElementById('activity-name').value.trim();
    const activityType = document.getElementById('activity-type').value;
    const activityAmount = Number(document.getElementById('activity-amount').value);

    if (!activityName || !Number.isInteger(activityAmount) || activityAmount < 1) {
        return;
    }
    // adds the new activity to the JSON data
    spoonsData.spoons.push({
        activity: activityName,
        type: activityType,
        amount: activityAmount
    });

    displaySpoonData();

    // determines activity list based on type
    let listName;
    if (activityType === 'subtract') {
        listName = 'Subtract Spoons';
    } else {
        listName = 'Add Spoons';
    }

    // alert to confirm new activity 
    alert(`"${activityName}" was added to the ${listName} list.`);
    activityForm.reset();
});


// Function to switch tabs
function switchTab(tabId) {
    document.querySelectorAll('.tracker-tab').forEach(tab => {tab.classList.toggle('active', tab.dataset.tab === tabId);});

    document.querySelectorAll('#spoon-data .tab-content').forEach(panel => {panel.classList.toggle('active', panel.id === tabId);});

    // Copilot debug to remove history from New Activity page
    const historySection = document.getElementById('spoon-history');
    if (historySection) {
        historySection.hidden = tabId === 'add-activity';
    }
}

// Function to display spoon history | Section generated with assistance from Copilot
function displaySpoonHistory() {
    const historyList = document.getElementById('history-list');
    historyList.replaceChildren();

    spoonHistory.slice(-5).reverse().forEach(entry => {
        const item = document.createElement('li');
        const name = document.createElement('span');
        const amount = document.createElement('span');

        name.className = 'activity-name';
        name.textContent = entry.activity;

        item.append(name, amount);
        historyList.appendChild(item);
    });
}

// Event listener for reset history button | Generated and integrated using Copilot in order to include all variables.
document.getElementById('reset-history').addEventListener('click', () => {
    spoonTotal = spoonMax;
    spoonHistory = [];
    timer = 0;
    seconds = 0;

    document.getElementById('spoon-timer').textContent = '00:00';

    updateSpoonCount();
    displaySpoonHistory();
});