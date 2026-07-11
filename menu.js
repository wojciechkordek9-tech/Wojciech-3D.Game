//create variables
var menu1 = document.getElementById("menu1");
var menu2 = document.getElementById("menu2");
var button1 = document.getElementById("button1");
var button2 = document.getElementById("button2");
var button3 = document.getElementById("button3");
var hud = document.getElementById("hud"); // Dodano pobieranie HUD

//create navigation
button1.onclick = function(){
	menu1.style.display = "none";
	hud.style.display = "block"; // HUD pojawia się po włączeniu gry
	
	CreateNewWorld();
	CreateSquares(coins,"coin");
	CreateSquares(keys,"key");
	CreateSquares(bottles,"bottle");
	canlock = true;

	var TimerGame = setInterval(Repeat, 10);
}
button2.onclick = function(){
	menu1.style.display = "none";
	menu2.style.display = "block";
}
button3.onclick = function(){
	menu2.style.display = "none";
	menu1.style.display = "block";
}