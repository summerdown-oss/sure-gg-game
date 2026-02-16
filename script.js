// Welcome Message
setTimeout(() => {
    const welcome = document.createElement('div');
    welcome.className = 'absolute top-20 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded pixel-text text-xs z-50 border-2 border-white';
    welcome.textContent = "Привет! Нажми на A/D для передвижения, ПРОБЕЛ для разговора";
    document.getElementById('game-container').appendChild(welcome);
    
    setTimeout(() => {
        welcome.remove();
    }, 3000);
}, 500);// Game State
const state = {
    playerX: 100,
    playerY: 0,
    velocity: 0,
    speed: 8,
    isMovingLeft: false,
    isMovingRight: false,
    facingRight: true,
    worldWidth: 1500,
    viewportWidth: window.innerWidth,
    npcs: {}
};

// Team Members Data
const teamData = {
    scripter: {
        name: "СУРИК",
        tool: "Движок Годот",
        color: "text-blue-400",
        icon: "code",
        description: `> Роль: Разработчик игровой логики
> Инструмент: Движок Годот (ГДСкрипт)
> Уровень силы: 99

Кодовой маг, который переносит механики в жизнь! 
Продвигает ГДСкрипт для управления над физикой, интерфейсом, 
и всей игровой логики. Превращает коффеин в
функциональные игры.

"Это не баг, а фича!"`,
        funFact: "Может написать 100 строчек кода, но ни 1 не будет работать."
    },
    modeler: {
        name: "ДАРХАН",
        tool: "Блендер",
        color: "text-orange-400",
        icon: "box",
        description: `> Роль: 3Д артист и аниматор
> Инструмент: Блендер
> Качество: Бесконечность

Архитектор всех времен! Создает персонажей, 
внешнюю среду и пропы. Изображает визуальные 
исключения, которые заставят сказать "ВАУ!" 

Усложняет кости с 2010.`,
        funFact: "Случайно создал 67 пончиков пока учился в блендере."
    },
    presenter: {
        name: "ЕРАСЫЛ",
        tool: "ПоверПойнт",
        color: "text-red-400",
        icon: "presentation",
        description: `> Роль: Показатель и Мастер питча
> Инструмент: ПоверПойнт / Слайды
> Харизма: 100

Голос Проекта! Создает невероятные 
эскизы и предоставляет питч-идеальные
презентации. Делает сложные идеи звучать легко 
и интересно.

Может озвучить любую фичу, как нечто новое.`,
        funFact: "У него есть 67 прикольных переходов про вокалоидов."
    },
    idear: {
        name: "БАТЫРХАН ой БАТЫРЖАН",
        tool: "ВотСап",
        color: "text-green-400",
        icon: "message-circle",
        description: `> Роль: креативный Лидер и координатор
> Инструмент: группа в ВотСапе
> Идеи в минуту: 50

Голова позади наших лиц! Мозговые 
концепты, координирующие команду по удивляющим целям
и голосовые в ВотСапе, сохраняющие креативность 
живой в 3 часа ночи.

"Ребята, у меня новая идея..."`,
        funFact: "Отправил 999+ сообщений, но их никто не прочитал."
    }
};

// DOM Elements
const player = document.getElementById('player');
const world = document.getElementById('world');
const dialogModal = document.getElementById('dialog-modal');
const dialogContent = document.getElementById('dialog-content');
const closeDialog = document.getElementById('close-dialog');
const dialogOk = document.getElementById('dialog-ok');
const starsContainer = document.getElementById('stars');

// Initialize Stars
function createStars() {
    for (let i = 0; i < 100; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 60 + '%';
        star.style.animationDelay = Math.random() * 2 + 's';
        starsContainer.appendChild(star);
    }
}

// Input Handling
document.addEventListener('keydown', (e) => {
    switch(e.key.toLowerCase()) {
        case 'a':
        case 'arrowleft':
            state.isMovingLeft = true;
            state.facingRight = false;
            break;
        case 'd':
        case 'arrowright':
            state.isMovingRight = true;
            state.facingRight = true;
            break;
        case ' ':
        case 'enter':
            checkNPCInteraction();
            break;
        case 'escape':
            closeDialogModal();
            break;
    }
});

document.addEventListener('keyup', (e) => {
    switch(e.key.toLowerCase()) {
        case 'a':
        case 'arrowleft':
            state.isMovingLeft = false;
            break;
        case 'd':
        case 'arrowright':
            state.isMovingRight = false;
            break;
    }
});

// Mobile Controls
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');

if (btnLeft && btnRight) {
    btnLeft.addEventListener('touchstart', (e) => {
        e.preventDefault();
        state.isMovingLeft = true;
        state.facingRight = false;
    });
    btnLeft.addEventListener('touchend', (e) => {
        e.preventDefault();
        state.isMovingLeft = false;
    });
    btnRight.addEventListener('touchstart', (e) => {
        e.preventDefault();
        state.isMovingRight = true;
        state.facingRight = true;
    });
    btnRight.addEventListener('touchend', (e) => {
        e.preventDefault();
        state.isMovingRight = false;
    });
}

// Game Loop
function update() {
    // Movement
    if (state.isMovingLeft) {
        state.playerX -= state.speed;
        player.classList.add('walking');
    } else if (state.isMovingRight) {
        state.playerX += state.speed;
        player.classList.add('walking');
    } else {
        player.classList.remove('walking');
    }

    // Boundaries - keep player within world bounds (0 to 1400px)
    state.playerX = Math.max(50, Math.min(state.playerX, 1350));

    // Camera Follow (keep player in view)
    const cameraOffset = Math.max(0, Math.min(state.playerX - state.viewportWidth / 2, state.worldWidth - state.viewportWidth));
    world.style.transform = `translateX(-${cameraOffset}px)`;

    // Update Player Position (relative to world)
    player.style.left = state.playerX + 'px';
    
    // Flip player based on direction
    player.style.transform = state.facingRight ? 'scaleX(1)' : 'scaleX(-1)';

    requestAnimationFrame(update);
}

// NPC Interaction - uses getBoundingClientRect for accurate screen positions
function getDistanceToNPC(npc) {
    const npcRect = npc.getBoundingClientRect();
    const playerRect = player.getBoundingClientRect();
    return Math.abs(playerRect.left + playerRect.width/2 - (npcRect.left + npcRect.width/2));
}

document.querySelectorAll('.npc').forEach(npc => {
    npc.addEventListener('click', (e) => {
        e.stopPropagation();
        const role = npc.getAttribute('data-role');
        const distance = getDistanceToNPC(npc);
        
        // Check if player is close enough (within 250px on screen)
        if (distance < 250) {
            showDialog(role);
        } else {
            showToast("Get closer to talk!");
        }
    });
});

function checkNPCInteraction() {
    document.querySelectorAll('.npc').forEach(npc => {
        const role = npc.getAttribute('data-role');
        const distance = getDistanceToNPC(npc);
        
        if (distance < 200) {
            showDialog(role);
            return; // Only talk to one at a time
        }
    });
}

function showDialog(role) {
    const data = teamData[role];
    if (!data) return;

    dialogContent.innerHTML = `
        <div class="mb-4">
            <h2 class="${data.color} text-lg mb-2 border-b-2 border-gray-600 pb-2">${data.name}</h2>
            <div class="text-xs text-gray-400 mb-4">Tool: ${data.tool}</div>
        </div>
        <div class="text-gray-200 whitespace-pre-line text-xs leading-loose mb-4">
            ${data.description}
        </div>
        <div class="bg-gray-700 p-3 rounded border-l-4 border-yellow-500">
            <div class="text-[10px] text-yellow-300 mb-1">FUN FACT:</div>
            <div class="text-xs text-gray-300">${data.funFact}</div>
        </div>
    `;
    
    dialogModal.classList.remove('hidden');
    dialogModal.classList.add('flex');
}

function closeDialogModal() {
    dialogModal.classList.add('hidden');
    dialogModal.classList.remove('flex');
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'absolute top-20 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded pixel-text text-xs z-50 border-2 border-white';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 2000);
}

// Event Listeners
closeDialog.addEventListener('click', closeDialogModal);
dialogOk.addEventListener('click', closeDialogModal);
dialogModal.addEventListener('click', (e) => {
    if (e.target === dialogModal) closeDialogModal();
});

// Window Resize
window.addEventListener('resize', () => {
    state.viewportWidth = window.innerWidth;
});

// Initialize
createStars();
update();

// Welcome Message
setTimeout(() => {
    showToast("Привет! Встречай команду! →");
}, 1000);