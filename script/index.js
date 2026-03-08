const loginBtn = document.querySelector(".btn");

loginBtn.addEventListener("click", function (e) {
    e.preventDefault(); // stop form refresh
    window.location.href = "home.html"; // go to homepage
});