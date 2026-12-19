// Controls the splash screen functionality
document.addEventListener('DOMContentLoaded', () => {
  const splashScreen = document.getElementById('splash-screen');
  const mainContent = document.getElementById('container');
  const startButton = document.getElementById('splash-start-button');
  
  // Make sure theme selector is visible above splash screen
  const themeSelector = document.getElementById('theme-selector-container');
  if (themeSelector) {
    themeSelector.style.zIndex = '10000';
    themeSelector.style.display = 'block';
    const selectElement = document.getElementById('theme-selector');
    if (selectElement) selectElement.style.display = 'block';
  }
  
  // Load random lemon character image from pre-generated collection
  loadRandomLemonImage();
  
  // Set up timer to automatically dismiss splash screen after 5 seconds
  const splashTimer = setTimeout(() => {
    dismissSplashScreen();
  }, 5000);
  
  // Set up the start button to dismiss splash screen when clicked
  startButton.addEventListener('click', () => {
    clearTimeout(splashTimer); // Clear the automatic timer
    dismissSplashScreen();
  });
  
  function dismissSplashScreen() {
    splashScreen.classList.add('splash-fade-out');
    setTimeout(() => {
      splashScreen.style.display = 'none';
    }, 800);
  }
});

// Function to load a random lemon image from pre-generated collection
function loadRandomLemonImage() {
  const imageContainer = document.getElementById('lemon-image-container');
  
  // Clear any loading spinner
  imageContainer.innerHTML = '';
  
  // Generate a random number between 1 and 72 for the image
  const randomImageNumber = Math.floor(Math.random() * 72) + 1;
  const imageUrl = `https://www.yazooy.com/Resources/Images/LemonSynth/${randomImageNumber}.jpg`;
  
  // Create and append the image
  const img = document.createElement('img');
  img.src = imageUrl;
  img.alt = "Lemon DJ";
  img.className = "lemon-dj";
  
  // Add error handling in case image fails to load
  img.onerror = () => {
    console.error("Error loading image:", imageUrl);
    // Fallback if image loading fails
    imageContainer.innerHTML = `
      <div class="lemon-fallback">
        <div class="lemon"></div>
        <div class="keyboard"></div>
      </div>
    `;
  };
  
  imageContainer.appendChild(img);
}