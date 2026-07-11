var deg = Math.PI / 180; 

function player(x,y,z,rx,ry){
	this.x = x;
	this.y = y;
	this.z = z;
	this.rx = rx;
	this.ry = ry;
}

// ZWARTY LABIRYNT
var map = [
	[0, 100, 0, 90, 0, 0, 2000, 2000, "Patterns/123.jpg", 1],
	[0, -100, 0, 90, 0, 0, 2000, 2000, "Patterns/123.jpg", 1],
	
	[0, 0, -1000, 0, 0, 0, 2000, 200, "Patterns/images.png", 1],
	[0, 0, 1000, 0, 0, 0, 2000, 200, "Patterns/images.png", 1],
	[1000, 0, 0, 0, 90, 0, 2000, 200, "Patterns/images.png", 1],
	[-1000, 0, 0, 0, 90, 0, 2000, 200, "Patterns/images.png", 1],

	[-400, 0, -400, 0, 0, 0, 800, 200, "Patterns/images.png", 1], 
	[400, 0, -400, 0, 90, 0, 800, 200, "Patterns/images.png", 1], 
	[-400, 0, 400, 0, 0, 0, 800, 200, "Patterns/images.png", 1],
	[600, 0, 400, 0, 0, 0, 800, 200, "Patterns/images.png", 1],
	[0, 0, 600, 0, 90, 0, 800, 200, "Patterns/images.png", 1]
];

// Przedmioty
var coins = [
	[0, 30, -200, 0, 0, 0, 50, 50, "Patterns/kasa.png"],
	[800, 30, -800, 0, 0, 0, 50, 50, "Patterns/kasa.png"],
	[-800, 30, 800, 0, 0, 0, 50, 50, "Patterns/kasa.png"],
];

var keys = [
	[-200, 30, -200, 0, 0, 0, 50, 50, "Patterns/klucz.png"],
	[-800, 30, -800, 0, 0, 0, 50, 50, "Patterns/klucz.png"],
	[800, 30, 800, 0, 0, 0, 50, 50, "Patterns/klucz.png"],
];

var bottles = [
	[200, 30, -200, 0, 0, 0, 50, 50, "Patterns/butelka.png"],
	[800, 30, 0, 0, 0, 0, 50, 50, "Patterns/butelka.png"],
	[-800, 30, 0, 0, 0, 0, 50, 50, "Patterns/butelka.png"],
];

var PressLeft = 0;
var PressRight = 0;
var PressForward = 0;
var PressBack = 0;
var PressShift = 0;
var MouseX = 0;
var MouseY = 0;
var lock = false;
var canlock = false;

var velocityY = 0;
var gravity = 0.5;
var isGrounded = false;
var groundLevel = 50;

// Zmienne do liczników zdobytych przedmiotów
var countCoins = 0;
var countKeys = 0;
var countBottles = 0;

var container = document.getElementById("container");
var coinSound = new Audio();
coinSound.src = "sounds/coinpickup.mp3";
var keySound = new Audio();
keySound.src = "sounds/keypickup.mp3";
var bottleSound = new Audio();
bottleSound.src = "sounds/bottlepickup.mp3";

document.addEventListener("keydown", (event) => {
	if (event.key === "a" || event.key === "A") { PressLeft = 1; }
	if (event.key === "d" || event.key === "D") { PressRight = 1; }
	if (event.key === "w" || event.key === "W") { PressForward = 1; }
	if (event.key === "s" || event.key === "S") { PressBack = 1; }
	if (event.key === " " && isGrounded) { velocityY = -10; isGrounded = false; }
	if (event.key === "Shift") { PressShift = 1; }
	if (event.key === "f" || event.key === "F") { pawn.x = 0; pawn.y = groundLevel; pawn.z = 0; velocityY = 0; }
})

document.addEventListener("keyup", (event) => {
	if (event.key === "a" || event.key === "A") { PressLeft = 0; }
	if (event.key === "d" || event.key === "D") { PressRight = 0; }
	if (event.key === "w" || event.key === "W") { PressForward = 0; }
	if (event.key === "s" || event.key === "S") { PressBack = 0; }
	if (event.key === "Shift") { PressShift = 0; }
})

container.onclick = function(){
	if (canlock) container.requestPointerLock();
}

document.addEventListener("pointerlockchange", (event) => {
	lock=!lock;
})

document.addEventListener("mousemove",(event) => {
	MouseX = event.movementX;
	MouseY = event.movementY;
})

var pawn = new player(0, groundLevel, 0, 0, 0);
var world = document.getElementById("world");

function update() {
    let speed = PressShift ? 10 : 1; 
    let dx = ((PressRight - PressLeft) * speed) * Math.cos(pawn.ry*deg) - ((PressForward - PressBack) * speed) * Math.sin(pawn.ry*deg);
    let dz = -((PressRight - PressLeft) * speed) * Math.sin(pawn.ry*deg) - ((PressForward - PressBack) * speed) * Math.cos(pawn.ry*deg);
    
    velocityY += gravity;
    let dy = velocityY;
    
    let sensitivity = 0.2;
    let drx = MouseY * sensitivity;
    let dry = -MouseX * sensitivity;
    
    MouseX = MouseY = 0;
    
    let playerRadius = 30; 
    let playerHeight = 50; 
    let wallThickness = 50; 
    
    let nextX = pawn.x + dx;
    let nextZ = pawn.z + dz;
    let canMoveX = true;
    let canMoveZ = true;

    for (let i = 0; i < map.length; i++) {
        if (map[i][3] === 90) continue; 

        let cx = map[i][0]; 
        let cy = map[i][1]; 
        let cz = map[i][2]; 
        let w = map[i][6];  
        let h = map[i][7];  
        let ry = map[i][4]; 

        let minX, maxX, minZ, maxZ;
        
        let minY = cy - h / 2;
        let maxY = cy + h / 2;

        let isOverlappingY = (pawn.y + playerHeight > minY && pawn.y - playerHeight < maxY);

        if (isOverlappingY) {
            if (ry === 0 || ry === 180 || ry === -180) {
                minX = cx - w / 2;
                maxX = cx + w / 2;
                minZ = cz - wallThickness / 2;
                maxZ = cz + wallThickness / 2;
            } else if (ry === 90 || ry === -90 || ry === 270) {
                minX = cx - wallThickness / 2;
                maxX = cx + wallThickness / 2;
                minZ = cz - w / 2;
                maxZ = cz + w / 2;
            } else {
                continue;
            }

            if (nextX + playerRadius > minX && nextX - playerRadius < maxX &&
                pawn.z + playerRadius > minZ && pawn.z - playerRadius < maxZ) {
                canMoveX = false;
            }

            if (pawn.x + playerRadius > minX && pawn.x - playerRadius < maxX &&
                nextZ + playerRadius > minZ && nextZ - playerRadius < maxZ) {
                canMoveZ = false;
            }
        }
    }

    if (canMoveX) pawn.x += dx;
    if (canMoveZ) pawn.z += dz;
    pawn.y += dy;
    
    if (pawn.y >= groundLevel) {
        pawn.y = groundLevel;
        velocityY = 0;
        isGrounded = true;
    } else {
        isGrounded = false;
    }

    if (lock) {
        pawn.rx = pawn.rx + drx;
        pawn.ry = pawn.ry + dry;
    }

    if (pawn.rx > 90) pawn.rx = 90;
    if (pawn.rx < -90) pawn.rx = -90;

    world.style.transform = "translateZ(600px)" +
        "rotateX(" + (-pawn.rx) + "deg)" + "rotateY(" + (-pawn.ry) + "deg)" +
        "translate3d(" + (-pawn.x) + "px," + (-pawn.y) + "px," + (-pawn.z) + "px)";
}

function CreateNewWorld(){
	CreateSquares(map, "map")
}

function CreateSquares(squares,string){
	for(let i = 0; i < squares.length; i++){
		let newElement = document.createElement("div");
		newElement.className = string+"square";
		newElement.id = string + i;
		newElement.style.width = squares[i][6] + "px";
		newElement.style.height = squares[i][7] + "px"; 
		
		if(squares[i][8].startsWith("#")) {
			newElement.style.background = squares[i][8]; 
		} else {
			newElement.style.backgroundImage = "url('" + squares[i][8] + "')";
			newElement.style.backgroundSize = "cover";
		}
		newElement.style.opacity = squares[i][9] !== undefined ? squares[i][9] : 1;
		newElement.style.position = "absolute"; 
		
		newElement.style.transform = 
		"translate3d("+ (600 - squares[i][6]/2 + squares[i][0]) +"px,"+ 
		(400 - squares[i][7]/2 + squares[i][1]) +"px,"+ squares[i][2] +"px) "+ 
		"rotateX("+squares[i][3]+"deg) rotateY("+squares[i][4]+"deg) rotateZ("+squares[i][5]+"deg)";
		
		world.append(newElement);
	}
}

function interact(squares, string, objectSound) {
	for (let i = 0; i < squares.length; i++) { 
		let dis = (squares[i][0] - pawn.x)**2 + (squares[i][1] - pawn.y)**2 + (squares[i][2] - pawn.z)**2;
		let is = (squares[i][6])**2; 
		
		if (dis < is && squares[i][1] !== 1000000) {
			if (objectSound) {
				objectSound.currentTime = 0; 
				objectSound.play();
			}
			
			document.getElementById(string + i).style.display = "none";
			squares[i][1] = 1000000;
			
			// NOWA AKTUALIZACJA LICZNIKÓW (całe linijki)
			if (string === "coin") {
				countCoins++;
				document.getElementById("hud-coin").innerText = "Coins: " + countCoins + " / 3";
			} else if (string === "key") {
				countKeys++;
				document.getElementById("hud-key").innerText = "Keys: " + countKeys + " / 3";
			} else if (string === "bottle") {
				countBottles++;
				document.getElementById("hud-bottle").innerText = "Bottles: " + countBottles + " / 3";
			}
		}
	}
}

function rotate(squares, string, ra) {
	for (let i = 0; i < squares.length; i++) { 
		squares[i][4] = squares[i][4] + ra;
		document.getElementById(string + i).style.transform = 
		"translate3d("+ (600 - squares[i][6]/2 + squares[i][0]) +"px,"+ 
		(400 - squares[i][7]/2 + squares[i][1]) +"px,"+ squares[i][2] +"px) "+ 
		"rotateX("+squares[i][3]+"deg) rotateY("+squares[i][4]+"deg) rotateZ("+squares[i][5]+"deg)";
	}
}

function Repeat(){
	update();
	interact(coins, "coin", coinSound); 
	interact(keys, "key", keySound);
	interact(bottles, "bottle", bottleSound);
	
	rotate(coins, "coin", 0.5);
	rotate(keys, "key", 0.5);
	rotate(bottles, "bottle", 0.5);
}