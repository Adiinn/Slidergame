const game = document.getElementById("game");
const player = document.getElementById("player");

let zutaten = [
    { id: "mehl",   menge: 3, gesammelt: 0 },
    { id: "zucker", menge: 2, gesammelt: 0 },
    { id: "ei",     menge: 2, gesammelt: 0 },
    { id: "honig",  menge: 2, gesammelt: 0 },
    { id: "zimt",   menge: 1, gesammelt: 0 }
];

let falscheSachen = [
    "kohle", 
    "fisch", 
    "socke", 
    "gurke"
];

let score = 0;
let leben = 3;
let spielLaeuft = false;
let spawnTimer;
let schildAktiv = false;

let audioMusik = new Audio("sounds/musik.wav");
let audioFangen = new Audio("sounds/fangen.wav");
let audioFertig = new Audio("sounds/fertig.wav");
let audioFalsch = new Audio("sounds/falsch.wav");
let audioGewonnen = new Audio("sounds/gewonnen.wav");
let audioVerloren = new Audio("sounds/verloren.wav");

audioMusik.loop = true;
audioMusik.volume = 0.4;
let musikAn = true;

function musikUmschalten() {
    if (musikAn == true) {
        audioMusik.pause();
        musikAn = false;
        document.getElementById("musik-button").style.backgroundImage = "url(img/ton-aus.svg)";
    } else {
        audioMusik.play();
        musikAn = true;
        document.getElementById("musik-button").style.backgroundImage = "url(img/ton-an.svg)";
    }
}

let playerX = window.innerWidth / 2;

function spielerBewegen(fingerX) {
    playerX = fingerX - game.getBoundingClientRect().left;

    let minX = player.offsetWidth / 2;
    const maxX = game.offsetWidth - player.offsetWidth / 2;
    let x = playerX;

    if (x < minX) x = minX;
    if (x > maxX) x = maxX;

    player.style.left = x / game.offsetWidth * 100 + "%";
}

function spawnItem() {
    const item = document.createElement("div");
    item.classList.add("item");

    let istGut;
    let name;

    let zufall = Math.random();

    if (zufall < 0.05) {
        name = "stern";
        istGut = true;
    }
    else if (zufall < 0.09) {
        name = "handschuh";
        istGut = true;
    }
    else if (zufall < 0.44) {
        let nummer = Math.floor(Math.random() * falscheSachen.length);
        name = falscheSachen[nummer];
        istGut = false;
    } else {
        let nummer = Math.floor(Math.random() * zutaten.length);
        name = zutaten[nummer].id;
        istGut = true;
    }

    item.classList.add("icon-" + name);

    item.style.top = "-10%";
    game.appendChild(item);
    let maxLinks = 100 - item.offsetWidth / game.offsetWidth * 100;
    item.style.left = Math.random() * maxLinks + "%";
    moveItem(item, name, istGut);
}

function moveItem(item, name, istGut) {
    let y = 100;
    let speed = 4 + score * 0.1;

    const interval = setInterval(function() {
        if (spielLaeuft == false) {
            item.remove();
            clearInterval(interval);
            return;
        }

        y += speed;
        item.style.top = y / game.offsetHeight * 100 + "%";

        const itemRect = item.getBoundingClientRect();
        const playerRect = player.getBoundingClientRect();

        if (
            itemRect.left < playerRect.right &&
            itemRect.right > playerRect.left &&
            itemRect.top < playerRect.bottom &&
            itemRect.bottom > playerRect.top
        ) {
            if (name == "stern") {
                score += 5;
                bonusGefangen(item);
            } else if (name == "handschuh") {
                schildAufheben(item);
            } else if (istGut == true) {
                score++;
                richtigGefangen(name, item);
            } else if (schildAktiv == true) {
                schildBenutzen(item);
            } else {
                leben--;
                falschGefangen(item);
            }
            item.remove();
            clearInterval(interval);
        }

        if (y > game.offsetHeight) {
            item.remove();
            clearInterval(interval);
        }
    }, 20);
}

function richtigGefangen(name, item) {
    document.getElementById("punkte-wert").innerHTML = score;
    plusAnzeigen("+1", item);

    player.classList.add("fangen");
    setTimeout(function() {
        player.classList.remove("fangen");
    }, 300);

    for (let i = 0; i < zutaten.length; i++) {
        if (zutaten[i].id == name && zutaten[i].gesammelt < zutaten[i].menge) {
            zutaten[i].gesammelt++;
            document.getElementById("anzahl-" + name).innerHTML = zutaten[i].gesammelt + "/" + zutaten[i].menge;

            if (zutaten[i].gesammelt == zutaten[i].menge) {
                document.getElementById("check-" + name).classList.add("fertig");
                audioFertig.currentTime = 0;
                audioFertig.play();
            } else {
                audioFangen.currentTime = 0;
                audioFangen.play();
            }
        }
    }

    let fertigeZutaten = 0;
    for (let i = 0; i < zutaten.length; i++) {
        if (zutaten[i].gesammelt == zutaten[i].menge) {
            fertigeZutaten++;
        }
    }
    if (fertigeZutaten == zutaten.length) {
        spielEnde(true);
    }
}

function bonusGefangen(item) {
    document.getElementById("punkte-wert").innerHTML = score;
    plusAnzeigen("+5", item);
    audioFertig.currentTime = 0;
    audioFertig.play();

    player.classList.add("fangen");
    setTimeout(function() {
        player.classList.remove("fangen");
    }, 300);
}

function schildAufheben(item) {
    schildAktiv = true;
    player.classList.add("schild");
    plusAnzeigen("Schild!", item);
    audioFertig.currentTime = 0;
    audioFertig.play();
}

function schildBenutzen(item) {
    schildAktiv = false;
    player.classList.remove("schild");
    plusAnzeigen("Geschützt!", item);
    audioFangen.currentTime = 0;
    audioFangen.play();
}

function falschGefangen(item) {
    document.getElementById("kugel" + (leben + 1)).style.opacity = "0.3";
    document.getElementById("kugel" + (leben + 1)).style.animation = "kaputt 0.4s";

    plusAnzeigen("Igitt!", item);
    audioFalsch.currentTime = 0;
    audioFalsch.play();

    player.classList.add("wackeln");
    setTimeout(function() {
        player.classList.remove("wackeln");
    }, 350);

    if (leben == 0) {
        spielEnde(false);
    }
}

function plusAnzeigen(text, item) {
    let popup = document.createElement("div");
    popup.classList.add("popup");
    popup.innerHTML = text;
    popup.style.left = item.style.left;
    popup.style.top = item.style.top;
    game.appendChild(popup);

    setTimeout(function() {
        popup.remove();
    }, 800);
}

function spielStarten() {
    score = 0;
    leben = 3;
    schildAktiv = false;
    player.classList.remove("schild");
    document.getElementById("punkte-wert").innerHTML = 0;

    for (let i = 0; i < zutaten.length; i++) {
        zutaten[i].gesammelt = 0;
        document.getElementById("anzahl-" + zutaten[i].id).innerHTML = "0/" + zutaten[i].menge;
        document.getElementById("check-" + zutaten[i].id).classList.remove("fertig");
    }

    document.getElementById("kugel1").style.opacity = "1";
    document.getElementById("kugel1").style.animation = "";
    document.getElementById("kugel2").style.opacity = "1";
    document.getElementById("kugel2").style.animation = "";
    document.getElementById("kugel3").style.opacity = "1";
    document.getElementById("kugel3").style.animation = "";

    document.getElementById("start-screen").classList.remove("sichtbar");
    document.getElementById("end-screen").classList.remove("sichtbar");
    game.classList.add("laeuft");

    if (musikAn == true) {
        audioMusik.play();
    }

    spielLaeuft = true;
    spawnTimer = setInterval(spawnItem, 900);
}

function spielEnde(gewonnen) {
    spielLaeuft = false;
    clearInterval(spawnTimer);

    document.getElementById("end-punkte").innerHTML = score;

    if (gewonnen == true) {
        document.getElementById("end-bild").style.filter = "";
        document.getElementById("end-titel").innerHTML = "Mmmh, fertig!";
        document.getElementById("end-text").innerHTML = "Dein Lebkuchen ist fertig – lass ihn dir schmecken!";
        audioGewonnen.currentTime = 0;
        audioGewonnen.play();
    } else {
        document.getElementById("end-bild").style.filter = "brightness(0.3) sepia(0.6)";
        document.getElementById("end-titel").innerHTML = "Oh nein!";
        document.getElementById("end-text").innerHTML = "Dein Lebkuchen ist leider verbrannt";
        audioVerloren.currentTime = 0;
        audioVerloren.play();
    }

    setTimeout(function() {
        document.getElementById("end-screen").classList.add("sichtbar");
    }, 600);
}

document.getElementById("start-screen").classList.add("sichtbar");

for (let i = 0; i < 40; i++) {
    let flocke = document.createElement("div");
    flocke.classList.add("flocke");
    flocke.style.left = Math.random() * 100 + "%";
    flocke.style.animationDuration = 6 + Math.random() * 8 + "s";
    flocke.style.animationDelay = -Math.random() * 14 + "s";
    document.getElementById("schnee").appendChild(flocke);
}
