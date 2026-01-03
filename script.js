const apiKey = "bfc4e0402d6710dd4a00283ee2966a27";

// Live date & time
function updateDateTime() {
  const now = new Date();
  const options = { weekday:"long", year:"numeric", month:"long", day:"numeric" };
  const date = now.toLocaleDateString("en-IN", options);
  const time = now.toLocaleTimeString("en-IN");
  document.getElementById("dateTime").innerText = `${date} | ${time}`;
}
setInterval(updateDateTime,1000);
updateDateTime();

// Show weather
function showWeather(data) {
  const weatherMain = data.weather[0].main.toLowerCase();
  const icon = data.weather[0].icon;
  const iconEl = document.getElementById("weatherIcon");
  iconEl.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  iconEl.style.display = "block";

  document.body.className="";
  if(icon.includes("n")) document.body.classList.add("night");
  else if(weatherMain.includes("cloud")) document.body.classList.add("cloudy");
  else if(weatherMain.includes("rain")||weatherMain.includes("drizzle")) document.body.classList.add("rainy");
  else if(weatherMain.includes("snow")) document.body.classList.add("snow");
  else document.body.classList.add("sunny");

  document.getElementById("city").innerText=data.name;
  document.getElementById("temp").innerText=`🌡 Temperature: ${data.main.temp}°C`;
  document.getElementById("condition").innerText=`Condition: ${data.weather[0].main}`;
  document.getElementById("humidity").innerText=`💧 Humidity: ${data.main.humidity}%`;
  document.getElementById("wind").innerText=`💨 Wind: ${data.wind.speed} km/h`;
}

// Show 7-day forecast
function showForecast(data) {
  const forecastEl=document.getElementById("forecast");
  forecastEl.innerHTML="";
  data.daily.slice(1,8).forEach(day=>{
    const date=new Date(day.dt*1000).toLocaleDateString("en-IN",{weekday:"short"});
    const icon=`https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;
    forecastEl.innerHTML+=`
      <div class="day">
        <p>${date}</p>
        <img src="${icon}">
        <p>${Math.round(day.temp.day)}°C</p>
      </div>
    `;
  });
}

// City search
function getWeather() {
  const city=document.getElementById("cityInput").value.trim();
  const errorEl=document.getElementById("error");
  errorEl.innerText="";

  if(!city){ errorEl.innerText="Please enter a city name"; return; }

  fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`)
    .then(res=>res.json())
    .then(data=>{
      if(data.cod!==200){ errorEl.innerText="City not found ❌"; return; }
      showWeather(data);

      const lat=data.coord.lat;
      const lon=data.coord.lon;
      const oneCallAPI=`https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;

      fetch(oneCallAPI)
        .then(res=>res.json())
        .then(data=>showForecast(data));
    })
    .catch(()=>errorEl.innerText="Network or API error");
}

// Auto-location
function getLocationWeather() {
  const errorEl=document.getElementById("error");
  errorEl.innerText="";

  if(!navigator.geolocation){ errorEl.innerText="Geolocation not supported"; return; }

  navigator.geolocation.getCurrentPosition(
    position=>{
      const lat=position.coords.latitude;
      const lon=position.coords.longitude;

      fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`)
        .then(res=>res.json())
        .then(data=>showWeather(data))
        .catch(()=>errorEl.innerText="Unable to fetch current weather");

      const oneCallAPI=`https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
      fetch(oneCallAPI)
        .then(res=>res.json())
        .then(data=>showForecast(data));
    },
    ()=>{ errorEl.innerText="Location permission denied ❌"; }
  );
}