document.addEventListener('DOMContentLoaded', function () {
    const tagline = document.getElementById('tagline');
    if (!tagline) {
        return;
    }

    let currentIndex = 0;

    setInterval(function () {
        currentIndex = (currentIndex + 1) % wiseWords.length;
        tagline.classList.add('fading');
        setTimeout(function () {
            tagline.textContent = wiseWords[currentIndex];
            tagline.classList.remove('fading');
        }, 400);
    }, 5000);
});
