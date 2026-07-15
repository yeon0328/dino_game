const dino = document.getElementById("dino");
const obstacle = document.getElementById("obstacle");
const scoreDisplay = document.getElementById("score");
const startMessage = document.getElementById("start-message");

let score = 0;
let isAlive = true;
let isStarted = false;
let gameLoop;

// 속도 시스템 변수
let currentSpeed = 2.0; // 처음 시작 애니메이션 시간 (2.0초로 여유롭게 시작)

/* ===================================================
   [최대 속도 제한 설정]
   숫자가 작을수록 빠르고, 클수록 느립니다.
   1.2초 정도가 난이도 조절 후 편안하게 즐기기 좋은 최고 속도입니다.
   만약 이 속도도 너무 빠르다면 이 값을 1.3 또는 1.4로 올려보세요!
   =================================================== */
const minSpeed = 1.2;   

// 첫 장애물 종류 지정
obstacle.classList.add("cactus");

// 키보드 입력 감지 (스페이스바 또는 위쪽 화살표)
document.addEventListener("keydown", function(event) {
    if (event.code === "Space" || event.code === "ArrowUp") {
        if (!isStarted) {
            startGame();
        } else {
            jump();
        }
    }
});

// 게임 시작
function startGame() {
    isStarted = true;
    startMessage.style.display = "none";
    
    // 처음 속도 애니메이션 적용
    obstacle.style.animationDuration = currentSpeed + "s";
    obstacle.classList.add("block-animate");
    
    gameLoop = setInterval(loop, 10);
}

// 점프 동작
function jump() {
    if (!dino.classList.contains("jump") && isAlive) {
        dino.classList.add("jump");
        
        // 공룡 점프 속도도 장애물 속도에 맞춰 자연스럽게 조정
        let jumpDuration = Math.max(400, currentSpeed * 300); 
        dino.style.animationDuration = (jumpDuration / 1000) + "s";

        setTimeout(function() {
            dino.classList.remove("jump");
        }, jumpDuration);
    }
}

// 장애물 무작위 리셋 (새 또는 선인장)
function resetObstacle() {
    obstacle.classList.remove("cactus", "bird");
    if (Math.random() > 0.5) {
        obstacle.classList.add("bird");
    } else {
        obstacle.classList.add("cactus");
    }
}

// 매 프레임 충돌 및 점수 계산 루프
function loop() {
    if (!isAlive) return;

    let dinoBottom = parseInt(window.getComputedStyle(dino).getPropertyValue("bottom"));
    let dinoTop = dinoBottom + 40;
    let obstacleLeft = parseInt(window.getComputedStyle(obstacle).getPropertyValue("left"));
    
    let isBird = obstacle.classList.contains("bird");
    let obstacleBottom = isBird ? 60 : 0;
    let obstacleTop = isBird ? 75 : 45;
    let obstacleWidth = isBird ? 35 : 25;

    // 장애물이 왼쪽 화면 밖으로 완전히 나갔을 때 리셋 타이밍
    if (obstacleLeft < -25 && obstacleLeft > -30) {
        setTimeout(resetObstacle, 100); 
    }

    // 충돌 판정 (X축 범위와 Y축 범위가 모두 겹칠 때)
    let isHitX = (obstacleLeft > 50 - obstacleWidth) && (obstacleLeft < 90);
    let isHitY = (dinoBottom < obstacleTop) && (dinoTop > obstacleBottom);

    if (isHitX && isHitY) {
        // 게임 오버
        obstacle.classList.remove("block-animate");
        isAlive = false;
        clearInterval(gameLoop);
        
        alert("게임 오버! 최종 점수: " + Math.floor(score));
        location.reload(); // 새로고침하여 재시작
    } else {
        // 점수 증가
        score += 0.15;
        scoreDisplay.innerText = "Score: " + Math.floor(score);

        // 15점 얻을 때마다 속도를 0.1초씩 단축 (점점 빠르게)
        let targetSpeed = 2.0 - (Math.floor(score) / 15) * 0.1;
        
        // 최고 한계 속도(minSpeed)보다 빨라지는 것을 차단!
        if (targetSpeed < minSpeed) {
            targetSpeed = minSpeed;
        }

        // 바뀐 속도를 실시간으로 애니메이션에 반영
        if (currentSpeed !== targetSpeed) {
            currentSpeed = targetSpeed;
            obstacle.style.animationDuration = currentSpeed + "s";
        }
    }
}