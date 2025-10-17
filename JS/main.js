// Get a reference to the canvas DOM element
let canvas = document.getElementById('GameZone');
let context = canvas.getContext('2d');

// Set canvas dimensions explicitly for clarity (assuming it's 600x400 based on erase function)
canvas.width = 600;
canvas.height = 400;

// Player Constants
const startingX = 50, startingY = 50, shipLength = 50, playerSpeed = 5;

// Flags to tracked which keys are pressed
let up = false, down = false, space = false;

// Track the user's score
let score = 0;

// The delay between enemies (in milliseconds)
let timeBetweenEnemies = 2 * 1000; // Reduced for faster testing
const minTimeBetweenEnemies = 500; // Minimum delay

// ID to track the spawn timeout
let timeoutId = null;

// Arrays for game objects
let enemies = [];
let bullets = []; // Array for bullets

// Enemy Constants
const enemyBaseSpeed = 2;
const minEnemyLength = 15;
const maxEnemyLength = 30;

// Bullet Constants
const bulletSpeed = 7;
const bulletSize = 5;

// The player ship the user controls
let ship = {
    x: startingX,
    y: startingY,
    l: shipLength, // length/size of the ship (it's a square)
    s: playerSpeed,
    draw: function() {
        context.fillStyle = '#FF0000'; // Ship color (Red)
        
        // Main ship body (Square for simplicity)
        context.fillRect(this.x, this.y, this.l, this.l);
        
        // Cannon (a small rectangle extending from the front-center)
        let cannonLength = this.l / 3;
        let cannonWidth = this.l / 5;
        context.fillStyle = '#FFA500'; // Cannon color (Orange)
        context.fillRect(this.x + this.l, this.y + this.l / 2 - cannonWidth / 2, cannonLength, cannonWidth);
    }
  };

// Create a function to create an enemy and add it to the enemy list. This should be a square that is smaller than the player ship with a random size and speed.
function makeEnemy() {
    let enemyLength = Math.random() * (maxEnemyLength - minEnemyLength) + minEnemyLength;
    let enemySpeed = Math.random() * (enemyBaseSpeed * 1.5 - enemyBaseSpeed * 0.5) + enemyBaseSpeed * 0.5;
    
    // Start enemy off the right side of the screen, at a random Y position
    let enemy = {
        x: canvas.width,
        y: Math.random() * (canvas.height - enemyLength),
        l: enemyLength,
        s: enemySpeed,
        draw: function() {
            context.fillStyle = '#0000FF'; // Enemy color (Blue)
            context.fillRect(this.x, this.y, this.l, this.l);
        }
    };
    enemies.push(enemy);
}

// Create a function to check to see if A is inbetween B and C. Should return true or false;
function isWithin(a, b, c) {
    // Check if 'a' is between 'b' and 'c' (inclusive)
    return a >= b && a <= c;
}

// Using isWithin, check to see if two objects are colliding. think about checking the x and the y value.
function isColliding(a, b) {
    // a and b must have x, y, and l (length/size) properties
    
    // Check if x-ranges overlap
    let xOverlap = isWithin(a.x, b.x, b.x + b.l) || isWithin(b.x, a.x, a.x + a.l);

    // Check if y-ranges overlap
    let yOverlap = isWithin(a.y, b.y, b.y + b.l) || isWithin(b.y, a.y, a.y + a.l);

    return xOverlap && yOverlap;
}

// Show the game menu and instructions
function menu() {
  erase();
  context.fillStyle = '#000000';
  context.font = '36px Arial';
  context.textAlign = 'center';
  context.fillText('Click to Start', canvas.width / 2, canvas.height / 2);
  context.font = '20px Arial';
  context.fillText('Use UP and DOWN arrows to move. Press SPACE to shoot.', canvas.width / 2, canvas.height / 2 + 50);

  canvas.addEventListener('click', startGame);
  // Ensure canvas is focusable to receive keyboard events
  canvas.setAttribute('tabindex', '0');
  canvas.focus();
}

// This codes happens when the game starts.
function startGame() {
    // Reset game state
    score = 0;
    enemies = [];
    bullets = [];
    up = down = space = false;
    ship.x = startingX;
    ship.y = startingY;
    timeBetweenEnemies = 2000; // Reset speed

    // Kick off the enemy spawning
    spawnEnemies();
    // Kick off the draw loop
    draw();
    // Stop listening for click events
    canvas.removeEventListener('click', startGame);
    // Ensure canvas keeps focus for controls
    canvas.focus();
}

// Function to handle enemy spawning
function spawnEnemies() {
    makeEnemy();
    // Decrease delay over time to increase difficulty, but don't go below minTimeBetweenEnemies
    timeBetweenEnemies = Math.max(timeBetweenEnemies - 50, minTimeBetweenEnemies);
    timeoutId = setTimeout(spawnEnemies, timeBetweenEnemies);
}

// Show the end game screen
function endGame() {
    // Stop enemy spawning
    clearTimeout(timeoutId);
    // Stop listening for key events (for cleaner restart)
    up = down = space = false;
    
    // Show the final score
    erase();
    context.fillStyle = '#000000';
    context.font = '36px Arial';
    context.textAlign = 'center';
    context.fillText('GAME OVER!', canvas.width / 2, canvas.height / 2 - 40);
    context.font = '24px Arial';
    context.fillText('Final Score: ' + score, canvas.width / 2, canvas.height / 2);
    context.font = '20px Arial';
    context.fillText('Click to Restart', canvas.width / 2, canvas.height / 2 + 60);

    canvas.addEventListener('click', startGame);
}

// create the listener for keydown events. Use KeyCodes to perform the actions. You need an keydown for:
// UP, DOWN, SHOOT 
canvas.addEventListener('keydown', function(event) {
    // Prevent default scrolling for arrow keys and space
    if ([38, 40, 32].includes(event.keyCode)) {
        event.preventDefault();
    }

    switch (event.keyCode) {
        case 38: // UP arrow
            up = true;
            break;
        case 40: // DOWN arrow
            down = true;
            break;
        case 32: // SPACE bar (SHOOT)
            // Only shoot once per press, not continuously if held
            if (!space) {
                shoot();
                space = true;
            }
            break;
    }
});

// Listen for keyup events. 
// This is for any event you want to perform something when an key is lifted up, like to stop moving up or down when you stop pressing the relevant button.
canvas.addEventListener('keyup', function(event) {
    switch (event.keyCode) {
        case 38: // UP arrow
            up = false;
            break;
        case 40: // DOWN arrow
            down = false;
            break;
        case 32: // SPACE bar
            space = false;
            break;
    }
});

// Clear the canvas
function erase() {
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, canvas.width, canvas.height);
}

// Create a function to activate when the ship shoots. This should be an object that is tracked, so that you can see if it collides with enemies.
function shoot() {
  // Bullet starts just past the cannon tip
  let bulletX = ship.x + ship.l + ship.l / 3;
  // Bullet starts centered vertically relative to the ship
  let bulletY = ship.y + ship.l / 2 - bulletSize / 2;

  let bullet = {
    x: bulletX,
    y: bulletY,
    l: bulletSize, // Bullets are squares for simplicity
    s: bulletSpeed,
    draw: function() {
        context.fillStyle = '#00FF00'; // Bullet color (Green)
        context.fillRect(this.x, this.y, this.l, this.l);
    }
  };
  bullets.push(bullet);
}

// The main draw loop
function draw() {
  erase();
  let gameOver = false;
  
  // --- Enemy Management ---
  
  // Create a new array for enemies that survive the frame
  let survivingEnemies = [];
  
  // Draw and move the enemies.
  for (let i = 0; i < enemies.length; i++) {
    let enemy = enemies[i];
    
    // Move the enemy
    enemy.x -= enemy.s;

    // Check to see if any enemy collides with your ship.
    if (isColliding(ship, enemy)) {
      gameOver = true;
      break; // Exit loop immediately on collision
    }
    
    // Check if enemy went off the left side of the screen
    if (enemy.x + enemy.l > 0) {
        enemy.draw();
        survivingEnemies.push(enemy);
    }
    // Enemies that go off-screen are simply dropped from the list
  }
  
  // Update the enemies list
  enemies = survivingEnemies;
  survivingEnemies = []; // Clear for reuse or garbage collection
  
  if (gameOver) {
    endGame();
    return; // Stop the draw loop
  }

  // --- Player Ship Movement ---

  // Move the ship, based on if any of the movement flags are true.
  if (up) {
    ship.y -= ship.s;
  }
  if (down) {
    ship.y += ship.s;
  }

  // Create a clamp code, so that if the ship would be out of bounds (off the canvas) it instead is drawn within the canvas.
  ship.y = Math.max(0, ship.y); // Clamp top boundary
  ship.y = Math.min(canvas.height - ship.l, ship.y); // Clamp bottom boundary
  // Ship horizontal movement is not allowed, but clamp x just in case
  ship.x = Math.max(0, ship.x); 
  ship.x = Math.min(canvas.width - ship.l, ship.x); 

  // Draw the player ship
  ship.draw();

  // --- Bullet Management and Collision ---

  // Create a new array for bullets that survive the frame
  let survivingBullets = [];

  for (let i = 0; i < bullets.length; i++) {
    let bullet = bullets[i];
    
    // Move the bullet
    bullet.x += bullet.s;
    
    let hitEnemy = false;
    
    // 1) If the bullet collides with an enemy
    for (let j = 0; j < enemies.length; j++) {
        let enemy = enemies[j];
        if (isColliding(bullet, enemy)) {
            // Destroy the bullet
            hitEnemy = true;
            
            // Destroy the enemy (by excluding it from the next enemies array)
            // Splice is generally avoided in a loop, but here it's fine since we break and will re-check other bullets against the new list
            enemies.splice(j, 1); 
            
            // Add 1 to the player's score.
            score++;
            
            break; // Bullet can only hit one enemy
        }
    }
    
    // 2) If the bullet hits the wall of the canvas (right side)
    let offScreen = bullet.x >= canvas.width;
    
    // If the bullet neither hit an enemy nor is off-screen, it survives
    if (!hitEnemy && !offScreen) {
        bullet.draw();
        survivingBullets.push(bullet);
    }
  }

  // Update the bullets list
  bullets = survivingBullets;

  // --- Score Display ---

  // Draw the score at the top left of the canvas.
  context.fillStyle = '#000000';
  context.font = '20px Arial';
  context.textAlign = 'left';
  context.fillText('Score: ' + score, 10, 25);

  // --- Game Loop Control ---

  // End or continue the game
  if (gameOver) {
    endGame();
  } else {
    window.requestAnimationFrame(draw);
  }
}

// Start the game
menu();
// The menu function handles the initial focusing, but for key events to work, the canvas must have focus.
canvas.focus();