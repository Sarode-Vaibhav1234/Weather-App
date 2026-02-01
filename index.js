const userTab = document.querySelector("[data-user-weather]");
const searchTab = document.querySelector("[data-search-weather]");
const grantAccessContainer = document.querySelector(".grant-loc-container");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loading-container");
const userInfoContainer = document.querySelector(".user-info-container");
const accessButton = document.querySelector(".loc-btn");

let currentTab = userTab;
const api_key = "297c2c5bd6a7d220314b17317193002a";

currentTab.classList.add("current-tab");
getFromSessionStorage();

/* ---------------- TAB SWITCHING ---------------- */

userTab.addEventListener("click", () => switchTab(userTab));
searchTab.addEventListener("click", () => switchTab(searchTab));

function switchTab(clickedTab) {
    if (clickedTab !== currentTab) {
        currentTab.classList.remove("current-tab");
        currentTab = clickedTab;
        currentTab.classList.add("current-tab");

        if (clickedTab === searchTab) {
            grantAccessContainer.classList.remove("active");
            userInfoContainer.classList.remove("active");
            searchForm.classList.add("active");
        } else {
            searchForm.classList.remove("active");
            userInfoContainer.classList.remove("active");
            getFromSessionStorage();
        }
    }
}

/* ---------------- LOCATION LOGIC ---------------- */

function getFromSessionStorage() {
    const localCoordinates = sessionStorage.getItem("user-coordinates");
    if (!localCoordinates) {
        grantAccessContainer.classList.add("active");
    } else {
        fetchUserWeatherInfo(JSON.parse(localCoordinates));
    }
}

accessButton.addEventListener("click", getLocation);

function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(showPosition);
    } else {
        alert("Geolocation not supported");
    }
}

function showPosition(position) {
    const userCoordinates = {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
    };
    sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates);
}

/* ---------------- FETCH WEATHER ---------------- */

async function fetchUserWeatherInfo({ lat, lon }) {
    grantAccessContainer.classList.remove("active");
    loadingScreen.classList.add("active");

    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${api_key}&units=metric`
        );
        const data = await res.json();

        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
    } catch {
        loadingScreen.classList.remove("active");
        console.log("Error fetching weather");
    }
}

async function fetchSearchWeatherInfo(city) {
    loadingScreen.classList.add("active");
    grantAccessContainer.classList.remove("active");
    userInfoContainer.classList.remove("active");

    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${api_key}&units=metric`
        );
        const data = await res.json();

        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
    } catch {
        loadingScreen.classList.remove("active");
        console.log("Error fetching city weather");
    }
}

/* ---------------- RENDER UI ---------------- */

function renderWeatherInfo(weather) {
    document.querySelector("[data-city-name]").innerText = weather.name;
    document.querySelector("[data-country-icon]").src =
        `https://flagcdn.com/144x108/${weather.sys.country.toLowerCase()}.png`;

    document.querySelector("[data-weather-desc]").innerText =
        weather.weather[0].description;

    document.querySelector("[data-weather-icon]").src =
        `http://openweathermap.org/img/w/${weather.weather[0].icon}.png`;

    document.querySelector("[data-temp]").innerText =
        `${weather.main.temp} °C`;

    document.querySelector("[data-wind-speed]").innerText =
        `${weather.wind.speed} m/s`;

    document.querySelector("[data-humidity]").innerText =
        `${weather.main.humidity} %`;

    document.querySelector("[data-cloudiness]").innerText =
        `${weather.clouds.all} %`;
}

/* ---------------- SEARCH FORM ---------------- */

searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const city = document.querySelector("[data-cityInput]").value.trim();
    if (city) fetchSearchWeatherInfo(city);
});


//Flow of the website
//1.Initially , we have to check whether the user has already granted the location access or not.
//2.If granted then we will fetch the coordinates from session storage and fetch the weather info
//3.If not granted then we will show the search form to allow user to search weather info by city name
//4.If user clicks on grant access button then we will again ask for location access and fetch the weather info.
//5.If user clicks on search tab then we will show the search form and hide other containers.
//6.If user clicks on user tab then we will check for location access again and fetch the weather info accordingly.
//7.While fetching the weather info we will show the loading screen and hide other containers.
//8.Once we get the weather info we will hide the loading screen and show the weather info container.
//9.If any error occurs while fetching the weather info we will hide the loading screen and show an error message in console.
//10.We will also handle the case when user enters an invalid city name in the search form.